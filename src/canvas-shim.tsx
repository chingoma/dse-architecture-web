/**
 * canvas-shim.tsx
 *
 * Drop-in replacement for the `cursor/canvas` package used in Cursor Canvas files.
 * Implements every export consumed by dse-architecture-presentation.tsx using
 * plain React + inline styles + @dagrejs/dagre for layout.
 */
import React, {
  createContext,
  useContext,
  useState,
  CSSProperties,
  ReactNode,
} from 'react';
import * as dagre from '@dagrejs/dagre';

// ── Theme ──────────────────────────────────────────────────────────────────────

export interface Theme {
  mode: 'light' | 'dark';
  bg: { base: string; elevated: string; chrome: string };
  fill: { primary: string; secondary: string; tertiary: string };
  text: { primary: string; secondary: string; tertiary: string; onAccent: string };
  stroke: { primary: string; secondary: string };
  accent: { primary: string };
}

export const lightTheme: Theme = {
  mode: 'light',
  bg:     { base: '#ffffff',  elevated: '#f8fafc', chrome: '#f1f5f9' },
  fill:   { primary: '#e2e8f0', secondary: '#f1f5f9', tertiary: '#f8fafc' },
  text:   { primary: '#0f172a', secondary: '#475569', tertiary: '#94a3b8', onAccent: '#ffffff' },
  stroke: { primary: '#e2e8f0', secondary: '#cbd5e1' },
  accent: { primary: '#3b82f6' },
};

export const darkTheme: Theme = {
  mode: 'dark',
  bg:     { base: '#0f172a',  elevated: '#1e293b', chrome: '#0f172a' },
  fill:   { primary: '#334155', secondary: '#1e293b', tertiary: '#0f172a' },
  text:   { primary: '#f1f5f9', secondary: '#94a3b8', tertiary: '#64748b', onAccent: '#ffffff' },
  stroke: { primary: '#334155', secondary: '#475569' },
  accent: { primary: '#60a5fa' },
};

const ThemeContext = createContext<Theme>(lightTheme);

export function ThemeProvider({ children, theme }: { children: ReactNode; theme: Theme }) {
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useHostTheme(): Theme {
  return useContext(ThemeContext);
}

// ── Canvas state ──────────────────────────────────────────────────────────────

export function useCanvasState<T>(
  _key: string,
  initial: T,
): [T, React.Dispatch<React.SetStateAction<T>>] {
  return useState<T>(initial);
}

// ── DAG Layout ────────────────────────────────────────────────────────────────

interface DAGLayoutInput {
  nodes: { id: string }[];
  edges: { from: string; to: string }[];
  direction?: 'vertical' | 'horizontal';
  nodeWidth: number;
  nodeHeight: number;
  rankGap: number;
  nodeGap: number;
  padding: number;
}

interface LayoutNode { id: string; x: number; y: number }
interface LayoutEdge { sourceX: number; sourceY: number; targetX: number; targetY: number; isBackEdge: boolean }

export interface DAGLayoutOutput {
  width: number;
  height: number;
  nodes: LayoutNode[];
  edges: LayoutEdge[];
}

export function computeDAGLayout({
  nodes,
  edges,
  direction = 'vertical',
  nodeWidth,
  nodeHeight,
  rankGap,
  nodeGap,
  padding,
}: DAGLayoutInput): DAGLayoutOutput {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: direction === 'vertical' ? 'TB' : 'LR',
    ranksep: rankGap,
    nodesep: nodeGap,
  });

  for (const node of nodes) {
    g.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  }
  for (const edge of edges) {
    g.setEdge(edge.from, edge.to);
  }

  dagre.layout(g);

  // Convert dagre center coords to top-left and apply padding offset
  const layoutNodes: LayoutNode[] = nodes.map((node) => {
    const n = g.node(node.id);
    return { id: node.id, x: n.x - nodeWidth / 2 + padding, y: n.y - nodeHeight / 2 + padding };
  });

  const nodeMap = new Map(layoutNodes.map((n) => [n.id, n]));

  const layoutEdges: LayoutEdge[] = edges.map((edge) => {
    const src = nodeMap.get(edge.from);
    const tgt = nodeMap.get(edge.to);
    if (!src || !tgt) return { sourceX: 0, sourceY: 0, targetX: 0, targetY: 0, isBackEdge: false };

    // A back-edge goes upward (target top is above source top)
    const isBackEdge = direction === 'vertical'
      ? tgt.y + nodeHeight <= src.y
      : tgt.x + nodeWidth <= src.x;

    if (direction === 'vertical') {
      return {
        sourceX: src.x + nodeWidth / 2,
        sourceY: isBackEdge ? src.y : src.y + nodeHeight,
        targetX: tgt.x + nodeWidth / 2,
        targetY: isBackEdge ? tgt.y + nodeHeight : tgt.y,
        isBackEdge,
      };
    }
    return {
      sourceX: isBackEdge ? src.x : src.x + nodeWidth,
      sourceY: src.y + nodeHeight / 2,
      targetX: isBackEdge ? tgt.x + nodeWidth : tgt.x,
      targetY: tgt.y + nodeHeight / 2,
      isBackEdge,
    };
  });

  const graph = g.graph();
  return {
    width:  (graph.width  ?? 0) + padding * 2,
    height: (graph.height ?? 0) + padding * 2,
    nodes: layoutNodes,
    edges: layoutEdges,
  };
}

// ── H1 ────────────────────────────────────────────────────────────────────────

export function H1({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const t = useHostTheme();
  return (
    <h1 style={{ fontSize: 22, fontWeight: 700, color: t.text.primary, margin: 0, lineHeight: 1.3, ...style }}>
      {children}
    </h1>
  );
}

// ── H2 ────────────────────────────────────────────────────────────────────────

export function H2({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const t = useHostTheme();
  return (
    <h2 style={{ fontSize: 15, fontWeight: 600, color: t.text.primary, margin: 0, lineHeight: 1.4, ...style }}>
      {children}
    </h2>
  );
}

// ── Text ──────────────────────────────────────────────────────────────────────

interface TextProps {
  children?: ReactNode;
  tone?: 'primary' | 'secondary' | 'tertiary';
  size?: 'small' | 'default';
  weight?: 'semibold';
  as?: 'p' | 'span' | 'div';
  style?: CSSProperties;
}

export function Text({ children, tone = 'primary', size = 'default', weight, as: tag = 'p', style }: TextProps) {
  const t = useHostTheme();
  const color =
    tone === 'secondary' ? t.text.secondary
    : tone === 'tertiary' ? t.text.tertiary
    : t.text.primary;

  const baseStyle: CSSProperties = {
    fontSize: size === 'small' ? 12 : 13,
    color,
    fontWeight: weight === 'semibold' ? 600 : 400,
    margin: 0,
    lineHeight: 1.6,
    ...style,
  };

  return React.createElement(tag, { style: baseStyle }, children);
}

// ── Stack ─────────────────────────────────────────────────────────────────────

interface StackProps { children: ReactNode; gap?: number; style?: CSSProperties }

export function Stack({ children, gap = 0, style }: StackProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap, ...style }}>
      {children}
    </div>
  );
}

// ── Grid ──────────────────────────────────────────────────────────────────────

interface GridProps { children: ReactNode; columns?: number; gap?: number; style?: CSSProperties }

export function Grid({ children, columns = 2, gap = 16, style }: GridProps) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      gap,
      ...style,
    }}>
      {children}
    </div>
  );
}

// ── Row ───────────────────────────────────────────────────────────────────────

interface RowProps { children: ReactNode; wrap?: boolean; gap?: number; style?: CSSProperties }

export function Row({ children, wrap = false, gap = 0, style }: RowProps) {
  return (
    <div style={{ display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', gap, alignItems: 'center', ...style }}>
      {children}
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────

export function Card({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const t = useHostTheme();
  return (
    <div style={{
      border: `1px solid ${t.stroke.primary}`,
      borderRadius: 8,
      overflow: 'hidden',
      background: t.bg.elevated,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function CardHeader({ children }: { children: ReactNode }) {
  const t = useHostTheme();
  return (
    <div style={{
      padding: '10px 14px',
      borderBottom: `1px solid ${t.stroke.primary}`,
      fontSize: 13,
      fontWeight: 600,
      color: t.text.primary,
      background: t.fill.secondary,
    }}>
      {children}
    </div>
  );
}

export function CardBody({ children }: { children: ReactNode }) {
  return <div style={{ padding: '12px 14px' }}>{children}</div>;
}

// ── Stat ──────────────────────────────────────────────────────────────────────

export function Stat({ value, label }: { value: string; label: string }) {
  const t = useHostTheme();
  return (
    <div style={{
      padding: '14px 16px',
      border: `1px solid ${t.stroke.primary}`,
      borderRadius: 8,
      background: t.bg.elevated,
    }}>
      <div style={{ fontSize: 26, fontWeight: 700, color: t.text.primary, lineHeight: 1.2 }}>{value}</div>
      <div style={{ fontSize: 11, color: t.text.secondary, marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ── Divider ───────────────────────────────────────────────────────────────────

export function Divider() {
  const t = useHostTheme();
  return <hr style={{ border: 'none', borderTop: `1px solid ${t.stroke.primary}`, margin: '2px 0' }} />;
}

// ── Pill ──────────────────────────────────────────────────────────────────────

interface PillProps {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export function Pill({ children, active, onClick, size = 'md' }: PillProps) {
  const t = useHostTheme();
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: size === 'sm' ? '3px 10px' : '4px 12px',
        fontSize: size === 'sm' ? 11 : 12,
        fontWeight: 500,
        borderRadius: 100,
        border: `1px solid ${active ? t.accent.primary : t.stroke.primary}`,
        background: active ? t.accent.primary : t.fill.secondary,
        color: active ? t.text.onAccent : t.text.primary,
        cursor: onClick ? 'pointer' : 'default',
        whiteSpace: 'nowrap',
        lineHeight: 1.4,
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────

interface ButtonProps {
  children: ReactNode;
  variant?: 'ghost' | 'primary';
  disabled?: boolean;
  onClick?: () => void;
}

export function Button({ children, variant = 'primary', disabled, onClick }: ButtonProps) {
  const t = useHostTheme();
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: '6px 16px',
        fontSize: 13,
        fontWeight: 500,
        borderRadius: 6,
        border: variant === 'ghost' ? `1px solid ${t.stroke.primary}` : 'none',
        background: variant === 'ghost' ? 'transparent' : t.accent.primary,
        color: variant === 'ghost' ? t.text.primary : t.text.onAccent,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        fontFamily: 'inherit',
      }}
    >
      {children}
    </button>
  );
}

// ── Callout ───────────────────────────────────────────────────────────────────

type CalloutTone = 'danger' | 'warning' | 'success' | 'info' | 'neutral';

interface CalloutColors { bg: string; border: string; title: string; body: string }

const CALLOUT_LIGHT: Record<CalloutTone, CalloutColors> = {
  danger:  { bg: '#fef2f2', border: '#fca5a5', title: '#dc2626', body: '#374151' },
  warning: { bg: '#fffbeb', border: '#fcd34d', title: '#d97706', body: '#374151' },
  success: { bg: '#f0fdf4', border: '#86efac', title: '#16a34a', body: '#374151' },
  info:    { bg: '#eff6ff', border: '#93c5fd', title: '#2563eb', body: '#374151' },
  neutral: { bg: '#f8fafc', border: '#e2e8f0', title: '#475569', body: '#374151' },
};

const CALLOUT_DARK: Record<CalloutTone, CalloutColors> = {
  danger:  { bg: '#450a0a', border: '#7f1d1d', title: '#f87171', body: '#cbd5e1' },
  warning: { bg: '#451a03', border: '#78350f', title: '#fbbf24', body: '#cbd5e1' },
  success: { bg: '#052e16', border: '#14532d', title: '#4ade80', body: '#cbd5e1' },
  info:    { bg: '#172554', border: '#1e3a8a', title: '#60a5fa', body: '#cbd5e1' },
  neutral: { bg: '#1e293b', border: '#334155', title: '#94a3b8', body: '#cbd5e1' },
};

interface CalloutProps {
  children?: ReactNode;
  tone?: CalloutTone;
  title?: string;
}

export function Callout({ children, tone = 'info', title }: CalloutProps) {
  const t = useHostTheme();
  const colors = t.mode === 'dark' ? CALLOUT_DARK[tone] : CALLOUT_LIGHT[tone];
  return (
    <div style={{
      padding: '12px 14px',
      borderRadius: 8,
      border: `1px solid ${colors.border}`,
      background: colors.bg,
    }}>
      {title && (
        <div style={{ fontSize: 12, fontWeight: 600, color: colors.title, marginBottom: children ? 6 : 0 }}>
          {title}
        </div>
      )}
      {children && (
        <div style={{ fontSize: 12, color: colors.body, lineHeight: 1.65 }}>{children}</div>
      )}
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────────────────────

type RowTone = 'danger' | 'warning' | 'success' | 'info' | null | undefined;

const ROW_TONE_LIGHT: Record<NonNullable<Exclude<RowTone, null | undefined>>, string> = {
  danger:  '#fef2f2',
  warning: '#fffbeb',
  success: '#f0fdf4',
  info:    '#eff6ff',
};
const ROW_TONE_DARK: Record<NonNullable<Exclude<RowTone, null | undefined>>, string> = {
  danger:  '#2d0a0a',
  warning: '#2d1a03',
  success: '#031a0e',
  info:    '#0f1a3d',
};

interface TableProps {
  headers: string[];
  rows: (string | ReactNode)[][];
  striped?: boolean;
  stickyHeader?: boolean;
  rowTone?: RowTone[];
}

export function Table({ headers, rows, striped, stickyHeader, rowTone }: TableProps) {
  const t = useHostTheme();
  const toneMap = t.mode === 'dark' ? ROW_TONE_DARK : ROW_TONE_LIGHT;

  return (
    <div style={{ overflowX: 'auto', border: `1px solid ${t.stroke.primary}`, borderRadius: 8 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, color: t.text.primary }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                style={{
                  padding: '8px 12px',
                  textAlign: 'left',
                  fontWeight: 600,
                  fontSize: 11,
                  color: t.text.secondary,
                  background: t.fill.secondary,
                  borderBottom: `1px solid ${t.stroke.primary}`,
                  position: stickyHeader ? 'sticky' : 'static',
                  top: stickyHeader ? 0 : undefined,
                  zIndex: stickyHeader ? 1 : undefined,
                  whiteSpace: 'nowrap',
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => {
            const tone = rowTone?.[ri];
            const toneBg = tone ? toneMap[tone as NonNullable<Exclude<RowTone, null | undefined>>] : undefined;
            const stripeBg = striped && ri % 2 === 1 ? t.fill.secondary : t.bg.base;
            const rowBg = toneBg ?? stripeBg;
            return (
              <tr key={ri} style={{ background: rowBg }}>
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    style={{
                      padding: '8px 12px',
                      borderBottom: ri < rows.length - 1 ? `1px solid ${t.stroke.primary}` : 'none',
                      verticalAlign: 'top',
                      lineHeight: 1.55,
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
