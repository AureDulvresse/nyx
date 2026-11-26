import Image from 'next/image'
import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { Alert01Icon, Shield02Icon, Idea01Icon, AlertCircleIcon, Legal01Icon } from 'hugeicons-react'
import { cn } from '@/lib/utils/cn'
import { MermaidDiagram } from './MermaidDiagram'

function Callout({
  children,
  icon: Icon,
  colorClass,
  label,
}: {
  children: ReactNode
  icon: React.ComponentType<{ size?: number; className?: string }>
  colorClass: string
  label: string
}): React.JSX.Element {
  return (
    <aside className={cn('not-prose my-8 rounded-2xl border border-l-4 bg-surface py-4 pl-5 pr-5 shadow-card', colorClass)}>
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em]">
        <Icon size={15} />
        {label}
      </div>
      <div className="mt-2 text-[0.95rem] leading-relaxed text-text-secondary [&>p]:m-0 [&>p+p]:mt-2">{children}</div>
    </aside>
  )
}

export const CehCallout = ({ children }: { children: ReactNode }): React.JSX.Element => (
  <Callout icon={Alert01Icon} colorClass="border-red text-red" label="CEH / OSCP">
    {children}
  </Callout>
)

export const AuditCallout = ({ children }: { children: ReactNode }): React.JSX.Element => (
  <Callout icon={Shield02Icon} colorClass="border-green text-green" label="Audit / Conformité">
    {children}
  </Callout>
)

export const TipCallout = ({ children }: { children: ReactNode }): React.JSX.Element => (
  <Callout icon={Idea01Icon} colorClass="border-blue text-blue" label="Astuce">
    {children}
  </Callout>
)

export const WarningCallout = ({ children }: { children: ReactNode }): React.JSX.Element => (
  <Callout icon={AlertCircleIcon} colorClass="border-orange text-orange" label="Attention">
    {children}
  </Callout>
)

export const LegalCallout = ({ children }: { children: ReactNode }): React.JSX.Element => (
  <Callout icon={Legal01Icon} colorClass="border-orange text-orange" label="Cadre légal">
    {children}
  </Callout>
)

export function Figure({
  src,
  alt,
  caption,
  width = 800,
  height = 450,
}: {
  src: string
  alt: string
  caption?: string
  width?: number
  height?: number
}): React.JSX.Element {
  return (
    <figure className="my-6">
      <div className="overflow-hidden rounded-xl border border-border">
        <Image src={src} alt={alt} width={width} height={height} className="h-auto w-full" />
      </div>
      {caption && <figcaption className="mt-3 text-center text-sm italic text-text-muted">{caption}</figcaption>}
    </figure>
  )
}

export function CompareTable({
  titleA,
  titleB,
  rows,
}: {
  titleA: string
  titleB: string
  rows: { a: string; b: string }[]
}): React.JSX.Element {
  return (
    <div className="not-prose my-8 overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="border-b border-border bg-surface-raised p-3 text-left font-medium text-blue">{titleA}</th>
            <th className="border-b border-border bg-surface-raised p-3 text-left font-medium text-red">{titleB}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td className="border-b border-border p-3 text-text-secondary last:border-0">{row.a}</td>
              <td className="border-b border-border p-3 text-text-secondary last:border-0">{row.b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Steps({
  steps,
}: {
  steps: { title: string; description: string; code?: string }[]
}): React.JSX.Element {
  return (
    <ol className="not-prose my-8 space-y-5">
      {steps.map((step, i) => (
        <li key={i} className="flex gap-4">
          <span className="w-6 shrink-0 font-display text-2xl leading-none text-purple">
            {i + 1}
          </span>
          {/* min-w-0: a long command must scroll inside its block, not widen the page. */}
          <div className="min-w-0 flex-1">
            <p className="font-medium text-text-primary">{step.title}</p>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-text-secondary">{step.description}</p>
            {step.code && (
              <pre className="mt-3 overflow-x-auto rounded-xl bg-code-bg p-4 font-mono text-sm text-code-text">
                <code>{step.code}</code>
              </pre>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function AttackDefenseTable({
  rows,
}: {
  rows: { phase: string; attack: string; defense: string }[]
}): React.JSX.Element {
  return (
    <div className="not-prose my-8 overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="border-b border-border bg-surface-raised p-3 text-left font-medium text-text-primary">Phase</th>
            <th className="border-b border-border bg-surface-raised p-3 text-left font-medium text-red">Attaque</th>
            <th className="border-b border-border bg-surface-raised p-3 text-left font-medium text-green">Défense</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td className="border-b border-border p-3 font-medium text-text-primary last:border-0">{row.phase}</td>
              <td className="border-b border-border p-3 text-text-secondary last:border-0">{row.attack}</td>
              <td className="border-b border-border p-3 text-text-secondary last:border-0">{row.defense}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function getTextContent(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(getTextContent).join('')
  if (isValidElement(node)) return getTextContent((node.props as { children?: ReactNode }).children)
  return ''
}

function CodeBlock({ children }: { children: ReactNode }): React.JSX.Element {
  const child = children as ReactElement<{ className?: string; children?: ReactNode }>
  const className = isValidElement(child) ? (child.props.className ?? '') : ''

  if (/language-mermaid/.test(className)) {
    return <MermaidDiagram source={getTextContent(child.props.children)} />
  }

  return <pre>{children}</pre>
}

export const MDX_COMPONENTS = {
  CehCallout,
  AuditCallout,
  TipCallout,
  WarningCallout,
  LegalCallout,
  Figure,
  CompareTable,
  Steps,
  AttackDefenseTable,
  pre: CodeBlock,
  table: ({ children }: { children: ReactNode }) => (
    <div className="my-8 overflow-x-auto">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
}
