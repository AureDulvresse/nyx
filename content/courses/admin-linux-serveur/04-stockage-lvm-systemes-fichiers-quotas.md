---
title: "Stockage : partitions, LVM, systèmes de fichiers et quotas"
chapter: 4
course: admin-linux-serveur
difficulty: intermediate
duration: 70
tags: [stockage, partitions, gpt, lvm, ext4, xfs, fstab, montage, quotas, raid]
objectives:
  - Inventorier les disques, partitions et systèmes de fichiers d'un serveur
  - Concevoir un partitionnement de serveur et créer des partitions GPT
  - "Administrer LVM : créer, agrandir, et prendre des instantanés de volumes logiques"
  - Choisir entre ext4 et XFS, créer et agrandir un système de fichiers à chaud
  - Écrire des entrées fstab sûres avec les bonnes options de montage, et mettre en place des quotas
---

## Introduction

« Le disque est plein » est probablement l'alerte la plus fréquente de la vie d'un administrateur. Une base de données qui s'arrête, des journaux qui ne s'écrivent plus, une mise à jour qui échoue à mi-chemin : un serveur sans espace disque cesse de rendre son service, et parfois de démarrer. Savoir **organiser le stockage dès l'installation** et **l'agrandir à chaud** sans interruption est une compétence centrale du métier.

Le cours **Linux pour la Cybersécurité** (chapitre 2) t'a présenté l'arborescence, les permissions et l'intérêt sécurité des options de montage `noexec`, `nosuid` et `nodev`. Ce chapitre traite de ce qui se trouve en dessous : les disques, les partitions, LVM, les systèmes de fichiers, les montages et les quotas. La stratégie de sauvegarde et le PRA sont abordés au chapitre 7 de ce cours et, à l'échelle de l'entreprise, dans le cours **Administration Systèmes et Réseaux d'Entreprise** (chapitre 5).

À la fin de ce chapitre, tu sauras inventorier le stockage d'un serveur, concevoir un partitionnement, administrer LVM, choisir et agrandir un système de fichiers, écrire un `/etc/fstab` qui ne t'empêchera pas de redémarrer, et limiter l'espace consommé par les utilisateurs.

## Les couches du stockage

Entre le disque physique et le fichier que lit une application, plusieurs couches s'empilent. Chacune peut être absente, mais leur ordre est toujours le même.

```mermaid
flowchart TB
    A[Disques physiques ou virtuels<br/>/dev/sda, /dev/nvme0n1, /dev/vdb] --> B[Partitions GPT<br/>/dev/sda1, /dev/nvme0n1p2]
    B --> C[RAID logiciel mdadm, facultatif<br/>/dev/md0]
    C --> D[Chiffrement LUKS, facultatif<br/>/dev/mapper/crypt]
    D --> E[LVM : volumes physiques → groupe de volumes → volumes logiques<br/>/dev/vg_data/lv_var]
    E --> F[Système de fichiers<br/>ext4, XFS]
    F --> G[Point de montage<br/>/var, /srv]
```

### Inventorier

```bash
# Arbre des périphériques blocs : disques, partitions, LVM, montages
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS,UUID

# Systèmes de fichiers montés et leurs options
findmnt -D
findmnt /var

# Espace utilisé, en tailles lisibles, et inodes (un disque peut être « plein » d'inodes)
df -hT
df -i

# Qui occupe la place ? Les 15 plus gros répertoires sous /var, sans traverser d'autres FS
sudo du -xh /var --max-depth=2 2>/dev/null | sort -rh | head -15
```

Les noms des disques dépendent du type de matériel : `/dev/sdX` pour SATA/SCSI, `/dev/nvmeXnY` pour NVMe, `/dev/vdX` pour les disques virtio sous KVM. Ces noms **peuvent changer** d'un démarrage à l'autre, par exemple si un disque est ajouté : c'est pourquoi on référence les systèmes de fichiers par **UUID** dans `/etc/fstab`.

<TipCallout>
Un « disque plein » peut cacher deux autres causes : l'épuisement des **inodes** (des millions de petits fichiers, visible avec `df -i`), et un **fichier supprimé mais encore ouvert** par un processus, dont l'espace n'est libéré qu'à la fermeture. `sudo lsof +L1` liste ces fichiers ; redémarrer le service qui les tient libère la place.
</TipCallout>

## Partitionner un serveur

### GPT et UEFI

Les serveurs modernes démarrent en **UEFI** avec une table de partitions **GPT** (l'ancien format MBR est limité à 2 To et quatre partitions primaires). Un disque système UEFI contient au minimum une **partition système EFI** (ESP, FAT32, quelques centaines de Mo, montée sur `/boot/efi`), une partition `/boot` (les notes de version de Debian 13 recommandent au moins 768 Mo), puis le reste, de préférence géré par LVM.

### Quels points de montage séparer ?

Séparer certains répertoires dans des volumes distincts a deux intérêts : **un volume plein n'affecte pas les autres** (des journaux qui débordent ne bloquent pas la base de données), et on peut **appliquer des options de montage** restrictives par volume. Les guides de durcissement (CIS Benchmarks, guide ANSSI de configuration GNU/Linux) recommandent des volumes séparés pour `/tmp`, `/var`, `/var/log`, `/var/log/audit`, `/var/tmp` et `/home`.

| Point de montage | Pourquoi le séparer | Options typiques |
| --- | --- | --- |
| `/var/log` et `/var/log/audit` | Les journaux peuvent croître brutalement ; l'audit doit continuer même si le reste est plein | `nodev,nosuid,noexec` |
| `/var/lib/postgresql`, `/srv` | Données applicatives, à dimensionner et sauvegarder à part | `nodev,nosuid` |
| `/home` | Les utilisateurs ne doivent pas pouvoir remplir le système | `nodev,nosuid` |
| `/tmp`, `/var/tmp` | Répertoires accessibles en écriture par tous | `nodev,nosuid,noexec` |

Sur une VM à rôle unique, un découpage minimal suffit souvent : système, `/var/log`, et un volume de données. Le principe clé est de **laisser de l'espace libre dans le groupe de volumes LVM** plutôt que de tout allouer à l'installation : tu agrandiras à la demande le volume qui en a besoin.

### Créer des partitions

```bash
# Nouveau disque /dev/vdb : table GPT et une partition sur tout le disque, typée LVM
sudo parted --script /dev/vdb mklabel gpt mkpart data 1MiB 100% set 1 lvm on
sudo parted /dev/vdb print

# Alternative interactive : fdisk et gdisk savent aussi gérer GPT
# Faire relire la table de partitions au noyau si nécessaire
sudo partprobe /dev/vdb
```

<WarningCallout>
Les commandes de partitionnement et de formatage sont **destructrices** et ne demandent souvent aucune confirmation. Avant chaque commande, relis le nom du disque, vérifie avec `lsblk` qu'il n'est pas monté et ne contient rien d'utile, et sur un serveur de production fais-toi relire par un collègue. `wipefs -n /dev/vdb` affiche (sans rien effacer) les signatures présentes sur un disque.
</WarningCallout>

## LVM : la souplesse indispensable

LVM (*Logical Volume Manager*) ajoute une couche d'abstraction entre les partitions et les systèmes de fichiers :

- un **volume physique** (PV) est une partition ou un disque entier préparé pour LVM ;
- un **groupe de volumes** (VG) regroupe un ou plusieurs PV en un réservoir d'espace ;
- un **volume logique** (LV) est découpé dans le VG et reçoit un système de fichiers.

L'intérêt est immense en production : on agrandit un LV à chaud, on ajoute un disque à un VG quand il est plein, on déplace des données d'un disque à l'autre sans arrêt (`pvmove`), on prend des instantanés avant une opération risquée.

### Créer

```bash
# 1. Préparer la partition comme volume physique
sudo pvcreate /dev/vdb1
# 2. Créer un groupe de volumes
sudo vgcreate vg_data /dev/vdb1
# 3. Créer des volumes logiques (laisser de l'espace libre dans le VG)
sudo lvcreate -n lv_pgsql -L 20G vg_data
sudo lvcreate -n lv_backup -L 30G vg_data

# Inventaire : résumé puis détail
sudo pvs; sudo vgs; sudo lvs
sudo vgdisplay vg_data
```

### Agrandir à chaud

C'est l'opération la plus courante. Le volume `/var/lib/postgresql` est plein à 90 % ; le VG a de l'espace libre :

```bash
# Vérifier l'espace libre du VG (colonne VFree)
sudo vgs vg_data

# Agrandir le LV de 10 Go ET le système de fichiers en une seule commande (-r = --resizefs)
sudo lvextend -r -L +10G /dev/vg_data/lv_pgsql

# Ou utiliser tout l'espace libre restant
sudo lvextend -r -l +100%FREE /dev/vg_data/lv_pgsql

df -h /var/lib/postgresql
```

L'option `-r` appelle automatiquement le bon outil (`resize2fs` pour ext4, `xfs_growfs` pour XFS). Si le VG est lui-même plein, ajoute un disque :

```bash
sudo pvcreate /dev/vdc
sudo vgextend vg_data /dev/vdc
```

Dans une VM, on peut aussi agrandir le disque virtuel lui-même depuis l'hyperviseur, puis agrandir la partition (`growpart /dev/vdb 1`, paquet `cloud-guest-utils` ou `cloud-utils-growpart`) et le PV (`pvresize /dev/vdb1`) avant le LV.

### Instantanés

Un **instantané** (snapshot) LVM fige l'état d'un LV à un instant donné. Il est utile avant une opération risquée (mise à niveau majeure d'une application) ou pour sauvegarder un état cohérent pendant que le service continue.

```bash
# Instantané de 5 Go (espace pour stocker les blocs modifiés après sa création)
sudo lvcreate -s -n lv_pgsql_avant_maj -L 5G /dev/vg_data/lv_pgsql
sudo lvs   # la colonne Data% indique le remplissage de l'instantané

# Si l'opération a mal tourné : revenir à l'état de l'instantané (fusion au prochain montage)
sudo umount /var/lib/postgresql
sudo lvconvert --merge /dev/vg_data/lv_pgsql_avant_maj
# Si tout s'est bien passé : supprimer l'instantané
sudo lvremove /dev/vg_data/lv_pgsql_avant_maj
```

<WarningCallout>
Un instantané LVM classique **n'est pas une sauvegarde** : il se trouve sur les mêmes disques que l'original. Il devient aussi invalide s'il se remplit (100 % dans `Data%`), et il ralentit les écritures tant qu'il existe. Crée-le juste avant l'opération, surveille-le, supprime-le juste après.
</WarningCallout>

## Choisir un système de fichiers

<CompareTable
  titleA="ext4"
  titleB="XFS"
  rows={[
    { a: "Par défaut sur Debian et Ubuntu", b: "Par défaut sur RHEL et ses dérivés" },
    { a: "Très éprouvé, outils de réparation matures (e2fsck)", b: "Excellentes performances sur gros fichiers et forte concurrence d'écriture" },
    { a: "Agrandissement à chaud ; réduction possible hors ligne (démonté)", b: "Agrandissement à chaud ; réduction impossible" },
    { a: "Nombre d'inodes fixé à la création", b: "Inodes alloués dynamiquement" },
    { a: "Quotas via la fonctionnalité quota ou les options usrquota/grpquota", b: "Quotas intégrés (uquota, gquota, pquota) gérés par xfs_quota" },
  ]}
/>

Il existe d'autres choix : **Btrfs** (instantanés et compression intégrés, défaut de Fedora et openSUSE), ou **ZFS** (très apprécié pour le stockage de données, mais distribué hors du noyau pour des raisons de licence). Pour un serveur généraliste sur les distributions de ce cours, ext4 ou XFS sur LVM reste le choix le plus simple à exploiter.

```bash
# Créer les systèmes de fichiers, avec une étiquette lisible
sudo mkfs.xfs -L pgsql /dev/vg_data/lv_pgsql
sudo mkfs.ext4 -L backup /dev/vg_data/lv_backup

# Lire l'UUID et le type
sudo blkid /dev/vg_data/lv_pgsql

# ext4 : réserver moins de 5 % pour root sur un gros volume de données
sudo tune2fs -m 1 /dev/vg_data/lv_backup

# Vérifier un système de fichiers ext4 (TOUJOURS démonté)
sudo umount /srv/backup && sudo e2fsck -f /dev/vg_data/lv_backup
```

## Monter : /etc/fstab sans se piéger

Le fichier `/etc/fstab` décrit les montages à effectuer au démarrage. Sous systemd, chaque ligne est convertie en unité `.mount` par un générateur : c'est pourquoi il faut faire `systemctl daemon-reload` après l'avoir modifié.

```text
# /etc/fstab
# <source>                                 <point>               <type> <options>                         <dump> <pass>
UUID=3f6c2a9e-0d1b-4c6e-9a51-2b7e8f1d4c33  /var/lib/postgresql   xfs    defaults,nodev,nosuid              0      0
UUID=8a1d77c2-5e3f-4b21-a6d0-91c4e2f0b7aa  /srv/backup           ext4   defaults,nodev,nosuid,noexec,nofail 0     2
LABEL=journaux                             /var/log              ext4   defaults,nodev,nosuid,noexec       0      2
```

- La source est un **UUID** ou une **étiquette**, jamais `/dev/sdb1` qui peut changer.
- La dernière colonne (`pass`) indique l'ordre de vérification au démarrage : `1` pour la racine, `2` pour les autres ext4, `0` pour XFS (qui ne se vérifie pas par fsck au démarrage).
- **`nofail`** permet au serveur de démarrer même si ce volume est absent : indispensable pour un disque de sauvegarde amovible ou un partage réseau, à éviter pour un volume dont dépend un service.
- Pour un partage réseau (NFS, CIFS), ajoute `_netdev` et éventuellement `x-systemd.automount` pour monter à la première utilisation.

```bash
# Créer le point de montage, puis TESTER avant de redémarrer
sudo mkdir -p /var/lib/postgresql
sudo findmnt --verify            # vérifie la syntaxe et les sources de /etc/fstab
sudo systemctl daemon-reload
sudo mount -a                    # monte tout ce qui ne l'est pas encore
findmnt /var/lib/postgresql
```

<WarningCallout>
Une ligne fausse dans `/etc/fstab` (UUID mal recopié, point de montage absent) peut faire démarrer le serveur en **mode urgence** (`emergency.target`, chapitre 2), accessible seulement par la console. Teste **toujours** avec `findmnt --verify` et `mount -a` avant de redémarrer, et garde une copie de la version précédente du fichier.
</WarningCallout>

### Déplacer des données vers un nouveau volume

Cas classique : `/var/log` est sur la racine et menace de la remplir ; tu veux le déplacer sur un volume dédié.

```bash
sudo lvcreate -n lv_log -L 10G vg_data && sudo mkfs.ext4 -L journaux /dev/vg_data/lv_log
sudo mount /dev/vg_data/lv_log /mnt
# Copier en conservant droits, ACL, attributs étendus et contextes SELinux
sudo rsync -aAXH /var/log/ /mnt/
sudo umount /mnt
# Ajouter la ligne fstab, puis monter par-dessus (idéalement en mode maintenance)
sudo mount /var/log && sudo systemctl restart systemd-journald rsyslog 2>/dev/null
# Sur RHEL : rétablir les contextes SELinux
sudo restorecon -Rv /var/log
```

## Quotas : limiter la consommation

Les quotas limitent l'espace (et le nombre de fichiers) qu'un utilisateur, un groupe ou un **projet** (un répertoire) peut consommer sur un système de fichiers. Ils sont utiles sur un serveur partagé (hébergement, serveur de fichiers, `/home` d'un serveur de calcul) pour éviter qu'un seul utilisateur remplisse le volume de tous.

Chaque quota a une **limite douce** (dépassable pendant un délai de grâce, sept jours par défaut) et une **limite dure** (infranchissable).

### Sur XFS

```bash
# Activer les quotas utilisateurs et projets au montage (fstab), puis remonter
#   UUID=...  /home  xfs  defaults,nodev,nosuid,uquota,pquota  0 0
# Sur XFS, les options de quota ne s'activent pas par un simple remount : il faut démonter et remonter
sudo umount /home && sudo mount /home

# Limiter l'utilisateur andiaye à 5 Go (souple) / 6 Go (dur)
sudo xfs_quota -x -c 'limit bsoft=5g bhard=6g andiaye' /home
# Rapport lisible
sudo xfs_quota -x -c 'report -h' /home
```

### Sur ext4

```bash
sudo apt install quota       # ou dnf install quota
# Activer la fonctionnalité quota intégrée (système de fichiers démonté)
sudo umount /home
sudo tune2fs -O quota /dev/vg_data/lv_home
# Monter avec les options usrquota,grpquota (fstab), puis activer
sudo mount /home && sudo quotaon -v /home

# Fixer une limite : blocs souples/durs en Ko, inodes souples/durs
sudo setquota -u andiaye 5000000 6000000 0 0 /home
sudo repquota -s /home
# Côté utilisateur
quota -s
```

<AuditCallout>
Lors d'un audit de configuration, le stockage révèle vite le niveau de soin : volumes séparés pour les journaux et l'audit, options `nodev`, `nosuid`, `noexec` sur les répertoires accessibles en écriture, espace libre réservé dans le groupe de volumes, supervision du remplissage avec seuils d'alerte. Les CIS Benchmarks et le guide ANSSI vérifient explicitement ces points de montage.
</AuditCallout>

## RAID et chiffrement, en bref

**RAID logiciel.** Sur un serveur physique sans contrôleur RAID matériel, `mdadm` agrège des disques : RAID 1 (miroir) pour le système, RAID 10 ou RAID 6 pour les données. Le RAID protège contre la panne d'un disque, **pas** contre une suppression accidentelle, un rançongiciel ou une corruption logique : il ne remplace jamais la sauvegarde. Surveille l'état avec `cat /proc/mdstat` et `mdadm --detail /dev/md0`.

**Chiffrement LUKS.** `cryptsetup` chiffre une partition entière. Il protège les données si un disque est volé ou mis au rebut, mais pas contre un attaquant qui accède au serveur en fonctionnement, puisque le volume est alors déverrouillé. Pour un serveur qui doit redémarrer sans intervention, le déverrouillage automatique repose sur le TPM (`systemd-cryptenroll`) ou sur un serveur réseau (Clevis et Tang sur RHEL).

## Erreurs fréquentes

- **Tout allouer à l'installation** : plus aucune marge pour agrandir le volume qui en a besoin.
- **Référencer `/dev/sdb1` dans fstab** : un ajout de disque change les noms et le serveur ne démarre plus.
- **Redémarrer sans avoir testé fstab** avec `findmnt --verify` et `mount -a`.
- **Vouloir réduire un XFS** : impossible, il faut sauvegarder, recréer et restaurer.
- **Garder un instantané LVM des semaines** : il se remplit, devient invalide et ralentit les écritures.
- **Confondre RAID et sauvegarde.**
- **Lancer `e2fsck` sur un système de fichiers monté**, au risque de le corrompre.

## Lab — Mise en pratique

**Environnement** : une VM Debian 13, Ubuntu 24.04 LTS ou AlmaLinux/Rocky 10 avec sudo. Pour ne prendre aucun risque, le lab utilise des **fichiers montés comme disques** (périphériques loop) : aucun vrai disque n'est modifié. Installe `lvm2`, `xfsprogs` et `quota` si besoin.

<Steps steps={[
  { title: "Créer deux faux disques", description: "Crée deux fichiers de 1 Go et attache-les comme périphériques loop. Repère leurs noms dans lsblk.", code: "sudo apt install -y lvm2 xfsprogs quota 2>/dev/null || sudo dnf install -y lvm2 xfsprogs quota\nsudo truncate -s 1G /var/tmp/disque1.img /var/tmp/disque2.img\nD1=$(sudo losetup --find --show /var/tmp/disque1.img)\nD2=$(sudo losetup --find --show /var/tmp/disque2.img)\necho $D1 $D2\nlsblk $D1 $D2" },
  { title: "Construire LVM", description: "Crée un PV sur le premier disque, un VG, puis un LV de 400 Mo en laissant de l'espace libre.", code: "sudo pvcreate $D1\nsudo vgcreate vg_lab $D1\nsudo lvcreate -n lv_data -L 400M vg_lab\nsudo pvs; sudo vgs; sudo lvs" },
  { title: "Formater et monter par UUID", description: "Formate le LV en XFS avec quotas utilisateurs, ajoute une ligne fstab par UUID avec nofail, vérifie fstab et monte.", code: "sudo mkfs.xfs -L labdata /dev/vg_lab/lv_data\nUUID=$(sudo blkid -s UUID -o value /dev/vg_lab/lv_data)\nsudo mkdir -p /srv/labdata\nsudo cp /etc/fstab /etc/fstab.bak\necho \"UUID=$UUID /srv/labdata xfs defaults,nodev,nosuid,uquota,nofail 0 0\" | sudo tee -a /etc/fstab\nsudo findmnt --verify\nsudo systemctl daemon-reload && sudo mount -a\nfindmnt /srv/labdata" },
  { title: "Remplir puis agrandir à chaud", description: "Écris 300 Mo de données, observe le taux d'occupation, puis agrandis le LV et le système de fichiers de 300 Mo sans démonter.", code: "sudo dd if=/dev/zero of=/srv/labdata/gros.bin bs=1M count=300 status=none\ndf -h /srv/labdata\nsudo lvextend -r -L +300M /dev/vg_lab/lv_data\ndf -h /srv/labdata" },
  { title: "Ajouter un disque au groupe", description: "Le VG est presque plein : ajoute le second disque et utilise tout l'espace libre.", code: "sudo vgs vg_lab\nsudo pvcreate $D2 && sudo vgextend vg_lab $D2\nsudo lvextend -r -l +100%FREE /dev/vg_lab/lv_data\nsudo vgs vg_lab; df -h /srv/labdata" },
  { title: "Poser un quota XFS", description: "Crée un utilisateur de test, limite-le à 50 Mo souple et 60 Mo dur, puis vérifie que l'écriture au-delà de la limite dure échoue.", code: "sudo useradd -m quotatest\nsudo install -d -o quotatest /srv/labdata/quotatest\nsudo xfs_quota -x -c 'limit bsoft=50m bhard=60m quotatest' /srv/labdata\nsudo -u quotatest dd if=/dev/zero of=/srv/labdata/quotatest/f bs=1M count=100 status=none || echo 'ecriture refusee : quota atteint'\nsudo xfs_quota -x -c 'report -h' /srv/labdata" },
  { title: "Tester un fstab cassé, sans redémarrer", description: "Ajoute volontairement une ligne avec un UUID inexistant et constate que findmnt --verify la détecte. Restaure ensuite la sauvegarde.", code: "echo 'UUID=00000000-dead-beef-0000-000000000000 /srv/faux ext4 defaults 0 2' | sudo tee -a /etc/fstab\nsudo findmnt --verify\nsudo cp /etc/fstab.bak /etc/fstab && echo \"UUID=$UUID /srv/labdata xfs defaults,nodev,nosuid,uquota,nofail 0 0\" | sudo tee -a /etc/fstab\nsudo findmnt --verify" },
  { title: "Nettoyer", description: "Démonte, supprime le VG, détache les périphériques loop et restaure fstab.", code: "sudo umount /srv/labdata\nsudo vgremove -y vg_lab\nsudo pvremove $D1 $D2\nsudo losetup -d $D1 $D2\nsudo rm /var/tmp/disque1.img /var/tmp/disque2.img\nsudo cp /etc/fstab.bak /etc/fstab && sudo systemctl daemon-reload\nsudo userdel -r quotatest" }
]} />

## À retenir

- Les couches du stockage : disque, partition GPT, RAID et chiffrement facultatifs, LVM, système de fichiers, point de montage.
- `lsblk -f`, `findmnt`, `df -hT`, `df -i` et `du -xh` inventorient le stockage ; `lsof +L1` trouve les fichiers supprimés encore ouverts.
- On sépare les volumes qui peuvent croître brutalement (`/var/log`, données) et on laisse de l'espace libre dans le VG.
- LVM : `pvcreate`, `vgcreate`, `lvcreate`, puis `lvextend -r` agrandit volume et système de fichiers à chaud.
- Un instantané LVM est temporaire et n'est pas une sauvegarde.
- ext4 se réduit hors ligne, XFS jamais ; XFS est le défaut de RHEL, ext4 celui de Debian et Ubuntu.
- Dans fstab : UUID ou étiquette, `nofail` pour les volumes non critiques, test avec `findmnt --verify` et `mount -a` avant tout redémarrage.
- Les quotas (`xfs_quota`, `setquota`) ont une limite douce avec délai de grâce et une limite dure.

## Questions de révision

1. Pourquoi référence-t-on les systèmes de fichiers par UUID dans `/etc/fstab` ?
2. Quels points de montage les guides de durcissement recommandent-ils de séparer, et pourquoi ?
3. Décris les trois objets de LVM et la commande qui crée chacun d'eux.
4. Quelle commande agrandit en une fois un volume logique et son système de fichiers ?
5. Que faire quand le groupe de volumes n'a plus d'espace libre ?
6. Pourquoi un instantané LVM n'est-il pas une sauvegarde, et quels sont ses risques s'il est conservé longtemps ?
7. Peut-on réduire un système de fichiers XFS ? Et un ext4 ?
8. À quoi servent les options `nofail` et `_netdev` dans fstab ?
9. Comment vérifier un fichier fstab modifié avant de redémarrer ?
10. Quelle est la différence entre une limite douce et une limite dure de quota ?
