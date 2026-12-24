import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import {
  Calendar,
  Clock,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Flag,
  Layers,
  TrendingUp,
  X,
  ChevronRight,
  ChevronLeft,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Briefcase,
  User,
  Link2,
  ArrowRight,
  GitBranch,
} from 'lucide-react';
import { Project, TimelineItem, TradeCategory, DependencyType } from '../types';
import { ALL_CATEGORIES } from '../services/storageService';
import { formatDate, formatCurrency, daysUntil, isOverdue } from '../utils/formatters';

// Helper: Calculate inclusive calendar days duration
export const calculateDurationInDays = (start: string, end: string): number => {
  if (!start || !end) return 1;
  const dStart = new Date(start);
  const dEnd = new Date(end);
  if (Number.isNaN(dStart.getTime()) || Number.isNaN(dEnd.getTime())) return 1;
  const diffTime = dEnd.getTime() - dStart.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
};

// Helper: Calculate end date from start date and duration (days)
export const calculateEndDateFromDuration = (start: string, duration: number): string => {
  if (!start || duration <= 0) return start;
  const dStart = new Date(start);
  if (Number.isNaN(dStart.getTime())) return start;
  dStart.setDate(dStart.getDate() + Math.max(0, duration - 1));
  return dStart.toISOString().split('T')[0];
};

// Helper: Calculate next calendar day
export const getNextDay = (dateStr: string): string => {
  if (!dateStr) return dateStr;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

interface ScheduleManagerProps {
  project: Project;
  timelineItems: TimelineItem[];
  budgetTotals: any;
  onAddTimelineItem: (item: Omit<TimelineItem, 'id'>) => void;
  onUpdateTimelineItem: (item: TimelineItem) => void;
  onDeleteTimelineItem: (id: string) => void;
}

type ViewMode = 'weeks' | 'months' | 'quarters';

export const ScheduleManager: React.FC<ScheduleManagerProps> = ({
  project,
  timelineItems,
  budgetTotals,
  onAddTimelineItem,
  onUpdateTimelineItem,
  onDeleteTimelineItem,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('months');
  const [filterType, setFilterType] = useState<'all' | 'milestones' | 'phases' | 'critical' | 'in_progress'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<TimelineItem | null>(null);
  const [editDurationDays, setEditDurationDays] = useState<number>(1);

  // New Item Form State
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'task' | 'phase' | 'milestone'>('task');
  const [newStartDate, setNewStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [newDurationDays, setNewDurationDays] = useState<number>(30);
  const [newEndDate, setNewEndDate] = useState(
    calculateEndDateFromDuration(new Date().toISOString().split('T')[0], 30)
  );
  const [newPredecessorId, setNewPredecessorId] = useState<string>('');
  const [newDependencyType, setNewDependencyType] = useState<DependencyType>('finish_to_start');
  const [newProgress, setNewProgress] = useState<number>(0);
  const [newAssignee, setNewAssignee] = useState('');
  const [newCategory, setNewCategory] = useState<string>('שלד ובטונים');
  const [newIsCritical, setNewIsCritical] = useState<boolean>(false);
  const [newNotes, setNewNotes] = useState('');

  // Filter items
  const filteredItems = useMemo(() => {
    return timelineItems.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.assignee && item.assignee.toLowerCase().includes(searchTerm.toLowerCase()));

      let matchesFilter = true;
      if (filterType === 'milestones') matchesFilter = item.type === 'milestone';
      if (filterType === 'phases') matchesFilter = item.type === 'phase';
      if (filterType === 'critical') matchesFilter = !!item.isCriticalPath;
      if (filterType === 'in_progress') matchesFilter = item.status === 'in_progress';

      const matchesCat = categoryFilter === 'all' || item.category === categoryFilter;

      return matchesSearch && matchesFilter && matchesCat;
    });
  }, [timelineItems, searchTerm, filterType, categoryFilter]);

  // Key KPI stats
  const totalItems = timelineItems.length;
  const milestones = timelineItems.filter((t) => t.type === 'milestone');
  const achievedMilestones = milestones.filter((t) => t.status === 'completed' || t.progressPercent === 100).length;
  const criticalItems = timelineItems.filter((t) => t.isCriticalPath);

  // Safe Date parser to prevent NaN/Invalid Date in D3 scaleTime()
  const safeDate = (val?: string, fallback?: Date): Date => {
    const fb = fallback || new Date();
    if (!val) return fb;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? fb : d;
  };

  // Calculate project schedule timeline elapsed %
  const fallbackStart = new Date();
  const fallbackEnd = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);
  const projectStart = safeDate(project.startDate, fallbackStart).getTime();
  const projectEnd = safeDate(project.estimatedEndDate, fallbackEnd).getTime();
  const now = new Date().getTime();
  const totalDuration = Math.max(1, projectEnd - projectStart);
  const elapsedDuration = Math.max(0, Math.min(totalDuration, now - projectStart));
  const timeProgressPercent = Math.min(100, Math.round((elapsedDuration / totalDuration) * 100));
  const daysLeftToHandover = Math.max(0, Math.ceil((projectEnd - now) / (1000 * 60 * 60 * 24)));

  // Render D3 Gantt Chart
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const width = Math.max(900, container.clientWidth);
    const rowHeight = 38;
    const margin = { top: 60, right: 280, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = Math.max(260, filteredItems.length * rowHeight);
    const totalHeight = innerHeight + margin.top + margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove(); // Clear previous render

    svg.attr('width', width).attr('height', totalHeight);

    // Calculate overall time domain safely
    let minDate = safeDate(project.startDate, new Date());
    let maxDate = safeDate(project.estimatedEndDate, new Date(minDate.getTime() + 180 * 24 * 60 * 60 * 1000));
    if (maxDate <= minDate) {
      maxDate = new Date(minDate.getTime() + 90 * 24 * 60 * 60 * 1000);
    }

    if (filteredItems.length > 0) {
      const dates = filteredItems.flatMap((d) => [
        safeDate(d.startDate, minDate),
        safeDate(d.endDate, safeDate(d.startDate, minDate)),
      ]);
      const itemMin = d3.min(dates);
      const itemMax = d3.max(dates);
      if (itemMin && itemMin < minDate) minDate = itemMin;
      if (itemMax && itemMax > maxDate) maxDate = itemMax;
    }

    // Add padding to time domain
    minDate = d3.timeMonth.offset(minDate, -1);
    maxDate = d3.timeMonth.offset(maxDate, 1);

    // X Scale (Time Scale)
    const xScale = d3.scaleTime().domain([minDate, maxDate]).range([0, innerWidth]);

    // Create main chart group
    const g = svg.append('g').attr('transform', `translate(${margin.right},${margin.top})`);

    // Grid lines & Time axis
    let timeInterval = d3.timeMonth.every(1);
    let timeFormat = d3.timeFormat('%m/%Y');

    if (viewMode === 'weeks') {
      timeInterval = d3.timeWeek.every(2);
      timeFormat = d3.timeFormat('%d/%m');
    } else if (viewMode === 'quarters') {
      timeInterval = d3.timeMonth.every(3);
      timeFormat = d3.timeFormat('Q%q %Y');
    }

    const xAxis = d3
      .axisTop(xScale)
      .ticks(timeInterval as any)
      .tickFormat((d) => timeFormat(d as Date))
      .tickSize(-innerHeight);

    const axisG = g.append('g').attr('class', 'timeline-axis').call(xAxis);

    // Style axis & grid lines
    axisG.select('.domain').attr('stroke', '#cbd5e1');
    axisG
      .selectAll('.tick line')
      .attr('stroke', '#e2e8f0')
      .attr('stroke-dasharray', '2,2')
      .attr('stroke-width', 1);

    axisG
      .selectAll('.tick text')
      .attr('fill', '#64748b')
      .attr('font-size', '11px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('dy', '-10px');

    // Zebra row backgrounds
    g.selectAll('.row-bg')
      .data(filteredItems)
      .enter()
      .append('rect')
      .attr('class', 'row-bg')
      .attr('x', 0)
      .attr('y', (_, i) => i * rowHeight)
      .attr('width', innerWidth)
      .attr('height', rowHeight)
      .attr('fill', (_, i) => (i % 2 === 0 ? 'rgba(241, 245, 249, 0.9)' : 'rgba(255, 255, 255, 0)'))
      .attr('rx', 4);

    // Draw Left/RTL labels column (Task Title, Assignee, Dates)
    const labelColumn = svg
      .append('g')
      .attr('class', 'labels-column')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Column header for labels
    labelColumn
      .append('text')
      .attr('x', margin.right - margin.left - 10)
      .attr('y', -16)
      .attr('text-anchor', 'end')
      .attr('fill', '#475569')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .text('משימה / אבן דרך בלו״ז');

    labelColumn
      .append('text')
      .attr('x', 10)
      .attr('y', -16)
      .attr('text-anchor', 'start')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'JetBrains Mono, monospace')
      .text('ביצוע %');

    // Arrowhead marker definition for task dependencies
    const defs = svg.append('defs');
    defs
      .append('marker')
      .attr('id', 'dep-arrow')
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 8)
      .attr('refY', 5)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M 0 1.5 L 8 5 L 0 8.5 z')
      .attr('fill', '#0284c7');

    // Label rows
    const labelGroups = labelColumn
      .selectAll('.label-row')
      .data(filteredItems)
      .enter()
      .append('g')
      .attr('class', 'label-row cursor-pointer')
      .attr('transform', (_, i) => `translate(0, ${i * rowHeight})`)
      .on('click', (_, d) => handleOpenEditItem(d));

    // Item title
    labelGroups
      .append('text')
      .attr('x', margin.right - margin.left - 10)
      .attr('y', rowHeight / 2 - 2)
      .attr('text-anchor', 'end')
      .attr('fill', (d) => (d.isCriticalPath ? '#b45309' : '#1e293b'))
      .attr('font-size', '12px')
      .attr('font-weight', (d) => (d.type === 'milestone' || d.isCriticalPath ? '700' : '500'))
      .text((d) => {
        const prefix = d.type === 'milestone' ? '◆ ' : d.isCriticalPath ? '⚡ ' : '';
        const rawTitle = d.title || '';
        const title = rawTitle.length > 28 ? rawTitle.substring(0, 26) + '...' : rawTitle;
        return `${prefix}${title}`;
      });

    // Subtitle: Category & Assignee & Duration & Predecessor
    labelGroups
      .append('text')
      .attr('x', margin.right - margin.left - 10)
      .attr('y', rowHeight / 2 + 13)
      .attr('text-anchor', 'end')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .text((d) => {
        const dur = calculateDurationInDays(d.startDate, d.endDate);
        const durText = d.type === 'milestone' ? 'אבן דרך' : `${dur} ימים`;
        const pred = d.predecessorId ? timelineItems.find((p) => p.id === d.predecessorId) : null;
        const predText = pred ? ` · 🔗 ${d.dependencyType === 'start_to_start' ? 'SS' : 'FS'}` : '';
        return `${d.category} · ${d.assignee || 'ללא אחראי'} · ${durText}${predText}`;
      });

    // Progress % text badge on left
    labelGroups
      .append('text')
      .attr('x', 12)
      .attr('y', rowHeight / 2 + 4)
      .attr('text-anchor', 'start')
      .attr('fill', (d) => (d.progressPercent === 100 ? '#047857' : d.progressPercent > 0 ? '#0369a1' : '#64748b'))
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('font-family', 'JetBrains Mono, monospace')
      .text((d) => `${d.progressPercent}%`);

    // Divider line between label column and Gantt bars
    svg
      .append('line')
      .attr('x1', margin.right - 8)
      .attr('y1', margin.top - 30)
      .attr('x2', margin.right - 8)
      .attr('y2', totalHeight - margin.bottom)
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 1.5);

    // Draw dependency lines between linked tasks before drawing bars
    const linksGroup = g.append('g').attr('class', 'dependency-links-layer pointer-events-none');
    filteredItems.forEach((item, itemIdx) => {
      if (!item.predecessorId) return;
      const predIdx = filteredItems.findIndex((p) => p.id === item.predecessorId);
      if (predIdx === -1) return;
      const pred = filteredItems[predIdx];

      const isSS = item.dependencyType === 'start_to_start';
      const sourceDate = isSS ? safeDate(pred.startDate, minDate) : safeDate(pred.endDate, minDate);
      const targetDate = safeDate(item.startDate, minDate);

      const sourceX = xScale(sourceDate);
      const sourceY = predIdx * rowHeight + rowHeight / 2;
      const targetX = xScale(targetDate);
      const targetY = itemIdx * rowHeight + rowHeight / 2;

      if (!Number.isFinite(sourceX) || !Number.isFinite(targetX)) return;

      const path = d3.path();
      path.moveTo(sourceX, sourceY);
      const midX = sourceX + (targetX > sourceX ? 14 : -14);
      path.lineTo(midX, sourceY);
      path.lineTo(midX, targetY);
      path.lineTo(targetX - 2, targetY);

      linksGroup
        .append('path')
        .attr('d', path.toString())
        .attr('fill', 'none')
        .attr('stroke', '#0284c7')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', isSS ? '3,3' : 'none')
        .attr('marker-end', 'url(#dep-arrow)')
        .attr('opacity', 0.85);
    });

    // Tooltip handler
    const tooltip = d3.select(tooltipRef.current);

    // Draw Gantt Bars & Milestone Diamonds
    const rows = g
      .selectAll('.gantt-row')
      .data(filteredItems)
      .enter()
      .append('g')
      .attr('class', 'gantt-row')
      .attr('transform', (_, i) => `translate(0, ${i * rowHeight})`);

    rows.each(function (d) {
      const node = d3.select(this);
      const sDate = safeDate(d.startDate, minDate);
      const eDate = safeDate(d.endDate, sDate);
      const startX = xScale(sDate);
      const endX = xScale(eDate);
      const barWidth = Math.max(14, (Number.isFinite(endX) && Number.isFinite(startX)) ? endX - startX : 14);
      const barHeight = d.type === 'phase' ? 22 : 18;
      const barY = (rowHeight - barHeight) / 2;

      if (d.type === 'milestone') {
        // Milestone Diamond
        const diamondSize = 13;
        const diamondGroup = node
          .append('g')
          .attr('class', 'milestone-node cursor-pointer')
          .attr('transform', `translate(${startX}, ${rowHeight / 2})`);

        // Glow halo for critical milestones
        if (d.isCriticalPath) {
          diamondGroup
            .append('path')
            .attr('d', d3.symbol().type(d3.symbolDiamond).size(260)())
            .attr('fill', 'rgba(245, 158, 11, 0.25)')
            .attr('stroke', '#d97706')
            .attr('stroke-width', 1.5);
        }

        diamondGroup
          .append('path')
          .attr('d', d3.symbol().type(d3.symbolDiamond).size(150)())
          .attr('fill', d.progressPercent === 100 ? '#10b981' : d.isCriticalPath ? '#f59e0b' : '#0284c7')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5);

        // Milestone date label
        diamondGroup
          .append('text')
          .attr('x', 14)
          .attr('y', 4)
          .attr('fill', '#475569')
          .attr('font-size', '10px')
          .attr('font-family', 'JetBrains Mono, monospace')
          .text(formatDate(d.startDate));
      } else {
        // Task / Phase Gantt Bar
        const barGroup = node.append('g').attr('class', 'task-bar-group cursor-pointer');

        // Background Bar
        barGroup
          .append('rect')
          .attr('x', startX)
          .attr('y', barY)
          .attr('width', barWidth)
          .attr('height', barHeight)
          .attr('rx', 4)
          .attr('fill', d.isCriticalPath ? 'rgba(251, 191, 36, 0.18)' : 'rgba(148, 163, 184, 0.22)')
          .attr('stroke', d.isCriticalPath ? '#d97706' : '#94a3b8')
          .attr('stroke-width', d.isCriticalPath ? 1.5 : 1);

        // Progress Fill
        if (d.progressPercent > 0) {
          const progressWidth = Math.max(0, (barWidth * d.progressPercent) / 100);
          barGroup
            .append('rect')
            .attr('x', startX)
            .attr('y', barY)
            .attr('width', progressWidth)
            .attr('height', barHeight)
            .attr('rx', 4)
            .attr(
              'fill',
              d.progressPercent === 100
                ? '#6ee7b7'
                : d.isCriticalPath
                ? '#fcd34d'
                : '#93c5fd'
            );
        }

        // Inline text label on bar if width allows
        if (barWidth > 70) {
          barGroup
            .append('text')
            .attr('x', startX + 8)
            .attr('y', barY + barHeight / 2 + 4)
            .attr('fill', '#0f172a')
            .attr('font-size', '10px')
            .attr('font-weight', '500')
            .text(d.title.length > 20 ? d.title.substring(0, 18) + '...' : d.title);
        }
      }

      // Tooltip Events
      node
        .on('mouseenter', (event) => {
          const durationDays = calculateDurationInDays(d.startDate, d.endDate);
          const pred = d.predecessorId ? timelineItems.find((p) => p.id === d.predecessorId) : null;

          tooltip.style('opacity', 1).html(`
            <div class="p-3 bg-slate-900 border border-slate-700 rounded-lg shadow-xl text-xs space-y-1.5 text-right font-sans">
              <div class="flex items-center justify-between gap-3 border-b border-slate-800 pb-1.5">
                <span class="font-bold text-white">${d.title}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] ${
                  d.type === 'milestone' ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300'
                }">
                  ${d.type === 'milestone' ? 'אבן דרך' : d.type === 'phase' ? 'שלב ראשי' : 'משימה'}
                </span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>תחום / ענף:</span>
                <span class="text-slate-200 font-medium">${d.category}</span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>לו״ז ביצוע:</span>
                <span class="font-mono text-slate-200">${formatDate(d.startDate)} — ${formatDate(d.endDate)}</span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>משך זמן ביצוע:</span>
                <span class="font-mono text-amber-300 font-semibold">${durationDays} ימים</span>
              </div>
              ${
                pred
                  ? `<div class="flex justify-between gap-4 text-slate-400">
                      <span>תלוי במשימת קדם:</span>
                      <span class="text-blue-300 font-medium">
                        ${pred.title} (${d.dependencyType === 'start_to_start' ? 'התחלה להתחלה SS' : 'סיום להתחלה FS'})
                      </span>
                    </div>`
                  : ''
              }
              <div class="flex justify-between gap-4 text-slate-400">
                <span>באחריות:</span>
                <span class="text-amber-300">${d.assignee || 'טרם שובץ'}</span>
              </div>
              <div class="flex justify-between gap-4 text-slate-400">
                <span>התקדמות ביצוע:</span>
                <span class="font-mono font-bold text-emerald-400">${d.progressPercent}%</span>
              </div>
              ${d.isCriticalPath ? '<div class="text-[11px] text-amber-400 font-semibold">⚡ נמצא על הנתיב הקריטי של הפרויקט</div>' : ''}
              ${d.notes ? `<div class="text-[11px] text-slate-400 italic pt-1 border-t border-slate-800">${d.notes}</div>` : ''}
            </div>
          `);
        })
        .on('mousemove', (event) => {
          tooltip
            .style('left', `${event.pageX + 15}px`)
            .style('top', `${event.pageY - 20}px`);
        })
        .on('mouseleave', () => {
          tooltip.style('opacity', 0);
        })
        .on('click', () => {
          handleOpenEditItem(d);
        });
    });

    // "TODAY" Line Marker
    const todayX = xScale(new Date());
    if (todayX >= 0 && todayX <= innerWidth) {
      const todayG = g.append('g').attr('class', 'today-marker');

      todayG
        .append('line')
        .attr('x1', todayX)
        .attr('y1', -24)
        .attr('x2', todayX)
        .attr('y2', innerHeight)
        .attr('stroke', '#dc2626')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '4,3');

      // Today Header Tag
      const todayBadge = todayG.append('g').attr('transform', `translate(${todayX}, -24)`);

      todayBadge
        .append('rect')
        .attr('x', -24)
        .attr('y', -16)
        .attr('width', 48)
        .attr('height', 16)
        .attr('rx', 4)
        .attr('fill', '#dc2626');

      todayBadge
        .append('text')
        .attr('x', 0)
        .attr('y', -4)
        .attr('text-anchor', 'middle')
        .attr('fill', '#ffffff')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .text('היום');
    }
  }, [filteredItems, viewMode, project]);

  // Add Modal Date & Predecessor Handlers
  const handlePredecessorChange = (predId: string, depType: DependencyType) => {
    setNewPredecessorId(predId);
    setNewDependencyType(depType);
    if (!predId) return;
    const pred = timelineItems.find((t) => t.id === predId);
    if (!pred) return;
    let targetStart = newStartDate;
    if (depType === 'finish_to_start') {
      targetStart = getNextDay(pred.endDate);
    } else {
      targetStart = pred.startDate;
    }
    setNewStartDate(targetStart);
    setNewEndDate(calculateEndDateFromDuration(targetStart, newDurationDays));
  };

  const handleDurationChange = (days: number) => {
    const valid = Math.max(1, days);
    setNewDurationDays(valid);
    setNewEndDate(calculateEndDateFromDuration(newStartDate, valid));
  };

  const handleStartDateChange = (start: string) => {
    setNewStartDate(start);
    setNewEndDate(calculateEndDateFromDuration(start, newDurationDays));
  };

  const handleEndDateChange = (end: string) => {
    setNewEndDate(end);
    const days = calculateDurationInDays(newStartDate, end);
    setNewDurationDays(days);
  };

  const handleCreateTimelineItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTimelineItem({
      projectId: project.id,
      title: newTitle.trim(),
      type: newType,
      startDate: newStartDate,
      endDate: newType === 'milestone' ? newStartDate : newEndDate,
      durationDays: newType === 'milestone' ? 1 : newDurationDays,
      predecessorId: newPredecessorId || undefined,
      dependencyType: newPredecessorId ? newDependencyType : undefined,
      progressPercent: Number(newProgress) || 0,
      assignee: newAssignee.trim(),
      status: Number(newProgress) === 100 ? 'completed' : Number(newProgress) > 0 ? 'in_progress' : 'todo',
      category: newCategory,
      isCriticalPath: newIsCritical,
      notes: newNotes.trim(),
    });

    // Reset Form
    setNewTitle('');
    setNewAssignee('');
    setNewProgress(0);
    setNewNotes('');
    setNewPredecessorId('');
    setNewDurationDays(30);
    setIsAddModalOpen(false);
  };

  // Edit Modal Date & Predecessor Handlers
  const handleOpenEditItem = (item: TimelineItem) => {
    const duration = item.durationDays || calculateDurationInDays(item.startDate, item.endDate);
    setEditDurationDays(duration);
    setSelectedItemForEdit({
      ...item,
      durationDays: duration,
      dependencyType: item.dependencyType || 'finish_to_start',
    });
  };

  const handleEditPredecessorChange = (predId: string, depType: DependencyType) => {
    if (!selectedItemForEdit) return;
    if (!predId) {
      setSelectedItemForEdit({
        ...selectedItemForEdit,
        predecessorId: undefined,
        dependencyType: undefined,
      });
      return;
    }
    const pred = timelineItems.find((t) => t.id === predId);
    let targetStart = selectedItemForEdit.startDate;
    if (pred) {
      if (depType === 'finish_to_start') {
        targetStart = getNextDay(pred.endDate);
      } else {
        targetStart = pred.startDate;
      }
    }
    const targetEnd = calculateEndDateFromDuration(targetStart, editDurationDays);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      predecessorId: predId,
      dependencyType: depType,
      startDate: targetStart,
      endDate: targetEnd,
    });
  };

  const handleEditDurationChange = (days: number) => {
    if (!selectedItemForEdit) return;
    const valid = Math.max(1, days);
    setEditDurationDays(valid);
    const targetEnd = calculateEndDateFromDuration(selectedItemForEdit.startDate, valid);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      durationDays: valid,
      endDate: targetEnd,
    });
  };

  const handleEditStartDateChange = (start: string) => {
    if (!selectedItemForEdit) return;
    const targetEnd = calculateEndDateFromDuration(start, editDurationDays);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      startDate: start,
      endDate: targetEnd,
    });
  };

  const handleEditEndDateChange = (end: string) => {
    if (!selectedItemForEdit) return;
    const days = calculateDurationInDays(selectedItemForEdit.startDate, end);
    setEditDurationDays(days);
    setSelectedItemForEdit({
      ...selectedItemForEdit,
      endDate: end,
      durationDays: days,
    });
  };

  const handleSaveEditedItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForEdit) return;

    onUpdateTimelineItem({
      ...selectedItemForEdit,
      durationDays: selectedItemForEdit.type === 'milestone' ? 1 : editDurationDays,
    });
    setSelectedItemForEdit(null);
  };

  return (
    <div className="space-y-6">
      {/* Title & Top Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>לו״ז וגאנט פרויקט</span>
            <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono">
              תרשים גאנט D3 אינטראקטיבי
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            מעקב אחר התקדמות לוחות הזמנים, אבני דרך מרכזיות, שלבי ביצוע ונתיב קריטי לצד תקציב הפרויקט.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          הוסף משימה / אבן דרך ללו״ז
        </button>
      </div>

      {/* Top 4 Timeline vs Budget Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Schedule Progress */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>זמן פרויקט שחלף (לו״ז)</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-blue-400 tracking-tight">
            {timeProgressPercent}%
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between">
            <span>נותרו למסירת מפתח:</span>
            <span className="font-mono text-white font-semibold">{daysLeftToHandover} ימים</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
            <div
              className="bg-blue-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${timeProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Card 2: Budget Execution Comparison */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>ביצוע תקציבי מול לוח זמנים</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400 tracking-tight">
            {budgetTotals?.executionPercent ?? 0}%
          </div>
          <div className="text-xs text-slate-400 mt-2 flex justify-between">
            <span>שולם בפועל לקבלנים:</span>
            <span className="font-mono text-white font-semibold">{formatCurrency(budgetTotals?.paidToDate ?? 0)}</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 mt-1.5 overflow-hidden">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${budgetTotals?.executionPercent ?? 0}%` }}
            />
          </div>
        </div>

        {/* Card 3: Milestones Achieved */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>אבני דרך שהושגו</span>
            <Flag className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400 tracking-tight">
            {achievedMilestones} מתוך {milestones.length}
          </div>
          <div className="text-xs text-slate-500 mt-2 flex justify-between">
            <span>אבני דרך קריטיות:</span>
            <span className="font-mono text-slate-300">
              {milestones.filter((m) => m.isCriticalPath).length} נקודות מפתח
            </span>
          </div>
        </div>

        {/* Card 4: Critical Path Items */}
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>משימות בנתיב הקריטי</span>
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-400 tracking-tight">
            {criticalItems.length} משימות
          </div>
          <div className="text-xs text-slate-500 mt-2">
            עיכוב במשימות אלו ידחה ישירות את מועד המסירה
          </div>
        </div>
      </div>

      {/* Gantt Control Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Search & Category */}
        <div className="flex flex-col sm:flex-row items-center gap-3 flex-1">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="חפש משימה, אבן דרך או קבלן..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3 pr-9 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-xs text-slate-400 shrink-0">ענף:</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            >
              <option value="all">כל הענפים</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Type Filters & Time Scale Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setFilterType('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filterType === 'all' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              הכל ({timelineItems.length})
            </button>
            <button
              onClick={() => setFilterType('milestones')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filterType === 'milestones' ? 'bg-slate-800 text-amber-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              אבני דרך ({milestones.length})
            </button>
            <button
              onClick={() => setFilterType('critical')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                filterType === 'critical' ? 'bg-slate-800 text-rose-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              נתיב קריטי ({criticalItems.length})
            </button>
          </div>

          {/* Time View Switcher */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/60 rounded-lg border border-slate-800">
            <button
              onClick={() => setViewMode('weeks')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'weeks' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              שבועי
            </button>
            <button
              onClick={() => setViewMode('months')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'months' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              חודשי
            </button>
            <button
              onClick={() => setViewMode('quarters')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                viewMode === 'quarters' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              רבעוני
            </button>
          </div>
        </div>
      </div>

      {/* Main D3 Gantt Visualization Container */}
      <div
        ref={containerRef}
        className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto relative shadow-inner"
      >
        {/* Gantt Legend Header */}
        <div className="p-3 border-b border-slate-800/80 bg-slate-950/60 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> שלב עבודה פעיל
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> הושלם 100%
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border-2 border-amber-500 bg-amber-500/20 inline-block" /> נתיב קריטי (⚡)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-amber-400 inline-block" /> אבן דרך מרכזית (◆)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-rose-500 inline-block" /> קו היום הנוכחי
            </span>
          </div>

          <span className="text-[11px] text-slate-500">
            * לחץ על כל משימה או אבן דרך לעדכון אחוז התקדמות ופרטי לו״ז
          </span>
        </div>

        {/* SVG Drawing Surface */}
        <div className="min-w-[900px]">
          <svg ref={svgRef} className="w-full select-none" />
        </div>

        {/* Floating Tooltip */}
        <div
          ref={tooltipRef}
          className="pointer-events-none fixed z-50 opacity-0 transition-opacity duration-150"
        />
      </div>

      {/* Add Timeline Item Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-400" />
                הוספת משימה או אבן דרך ללו״ז (גאנט)
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTimelineItem} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם המשימה / אבן הדרך *</label>
                <input
                  type="text"
                  required
                  placeholder="למשל: יציקת תקרת קומה 5 ובדיקת ברזל"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">סוג פריט בלו״ז *</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    <option value="phase">שלב ראשי (Phase)</option>
                    <option value="task">משימת עבודה (Task)</option>
                    <option value="milestone">אבן דרך (Milestone ◆)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">ענף / תחום ביצוע *</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  >
                    {ALL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Duration and Date Settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">משך ביצוע (בימים) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newDurationDays}
                    onChange={(e) => handleDurationChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך התחלה *</label>
                  <input
                    type="date"
                    required
                    value={newStartDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                {newType !== 'milestone' ? (
                  <div>
                    <label className="block text-slate-300 mb-1">תאריך סיום (מחושב) *</label>
                    <input
                      type="date"
                      required
                      value={newEndDate}
                      onChange={(e) => handleEndDateChange(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-400 mb-1">תאריך אבן הדרך</label>
                    <div className="px-3 py-2 bg-slate-800/60 border border-slate-700 rounded-lg text-slate-400 font-mono text-xs">
                      {newStartDate}
                    </div>
                  </div>
                )}
              </div>

              {/* Predecessor Task & Dependency Type Selection */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                  <GitBranch className="w-4 h-4 text-amber-400" />
                  <span>תלות במשימת קדם (קשר בלו״ז וסנכרון תאריכים)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">בחר משימת קדם</label>
                    <select
                      value={newPredecessorId}
                      onChange={(e) => handlePredecessorChange(e.target.value, newDependencyType)}
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                    >
                      <option value="">ללא משימת קדם (משימה עצמאית)</option>
                      {timelineItems.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title} ({formatDate(item.startDate)} - {formatDate(item.endDate)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">סוג תלות בביצוע</label>
                    <select
                      disabled={!newPredecessorId}
                      value={newDependencyType}
                      onChange={(e) => handlePredecessorChange(newPredecessorId, e.target.value as DependencyType)}
                      className={`w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs focus:outline-none focus:border-amber-400 ${
                        !newPredecessorId ? 'text-slate-500 cursor-not-allowed' : 'text-slate-100'
                      }`}
                    >
                      <option value="finish_to_start">סיום להתחלה (FS) - ביצוע מתחיל בסיום הקודמת</option>
                      <option value="start_to_start">התחלה להתחלה (SS) - ביצוע מתחיל יחד עם הקודמת</option>
                    </select>
                  </div>
                </div>
                {newPredecessorId && (
                  <p className="text-[11px] text-amber-400/90 pt-1">
                    ✓ תאריך התחלה וסיום מתעדכנים אוטומטית לפי משימת הקדם ומשך הביצוע ({newDurationDays} ימים).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">אחראי / קבלן מבצע</label>
                  <input
                    type="text"
                    placeholder="שם הקבלן או האחראי"
                    value={newAssignee}
                    onChange={(e) => setNewAssignee(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">אחוז התקדמות נוכחי (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newProgress}
                    onChange={(e) => setNewProgress(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-slate-950 rounded-lg border border-slate-800">
                <input
                  type="checkbox"
                  id="criticalCheckbox"
                  checked={newIsCritical}
                  onChange={(e) => setNewIsCritical(e.target.checked)}
                  className="rounded border-slate-700 text-amber-400 focus:ring-amber-400"
                />
                <label htmlFor="criticalCheckbox" className="text-xs text-slate-200 cursor-pointer">
                  סמן כפריט על <strong>הנתיב הקריטי</strong> של הפרויקט (קריטי לסיום בזמן)
                </label>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות ודגשים הנדסיים</label>
                <textarea
                  rows={2}
                  placeholder="הערות לגבי אישורים, בדיקות מעבדה וכו׳..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  שמור בלו״ז
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Timeline Item Modal */}
      {selectedItemForEdit && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-xl shadow-2xl p-4 sm:p-6 text-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-base text-white">עדכון התקדמות בלו״ז</h3>
                <p className="text-xs text-slate-400">{selectedItemForEdit.title}</p>
              </div>
              <button onClick={() => setSelectedItemForEdit(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditedItem} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">שם הפריט</label>
                <input
                  type="text"
                  required
                  value={selectedItemForEdit.title}
                  onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Edit Duration and Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-slate-300 mb-1">משך ביצוע (בימים) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editDurationDays}
                    onChange={(e) => handleEditDurationChange(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך התחלה *</label>
                  <input
                    type="date"
                    required
                    value={selectedItemForEdit.startDate}
                    onChange={(e) => handleEditStartDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">תאריך סיום (מחושב) *</label>
                  <input
                    type="date"
                    required
                    value={selectedItemForEdit.endDate}
                    onChange={(e) => handleEditEndDateChange(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Edit Predecessor Task & Dependency Type */}
              <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-slate-200 font-medium">
                  <GitBranch className="w-4 h-4 text-amber-400" />
                  <span>תלות במשימת קדם</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">בחר משימת קדם</label>
                    <select
                      value={selectedItemForEdit.predecessorId || ''}
                      onChange={(e) =>
                        handleEditPredecessorChange(
                          e.target.value,
                          selectedItemForEdit.dependencyType || 'finish_to_start'
                        )
                      }
                      className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 text-xs focus:outline-none focus:border-amber-400"
                    >
                      <option value="">ללא משימת קדם (עצמאית)</option>
                      {timelineItems
                        .filter((item) => item.id !== selectedItemForEdit.id)
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title} ({formatDate(item.startDate)} - {formatDate(item.endDate)})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[11px] mb-1">סוג תלות בביצוע</label>
                    <select
                      disabled={!selectedItemForEdit.predecessorId}
                      value={selectedItemForEdit.dependencyType || 'finish_to_start'}
                      onChange={(e) =>
                        handleEditPredecessorChange(
                          selectedItemForEdit.predecessorId || '',
                          e.target.value as DependencyType
                        )
                      }
                      className={`w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs focus:outline-none focus:border-amber-400 ${
                        !selectedItemForEdit.predecessorId ? 'text-slate-500 cursor-not-allowed' : 'text-slate-100'
                      }`}
                    >
                      <option value="finish_to_start">סיום להתחלה (FS) - ביצוע מתחיל בסיום הקודמת</option>
                      <option value="start_to_start">התחלה להתחלה (SS) - ביצוע מתחיל יחד עם הקודמת</option>
                    </select>
                  </div>
                </div>
                {selectedItemForEdit.predecessorId && (
                  <p className="text-[11px] text-amber-400/90 pt-1">
                    ✓ תאריכי הביצוע מתעדכנים אוטומטית לפי משימת הקדם ומשך הביצוע ({editDurationDays} ימים).
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">אחוז התקדמות בפועל (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={selectedItemForEdit.progressPercent}
                    onChange={(e) => {
                      const prog = Number(e.target.value);
                      setSelectedItemForEdit({
                        ...selectedItemForEdit,
                        progressPercent: prog,
                        status: prog === 100 ? 'completed' : prog > 0 ? 'in_progress' : 'todo',
                      });
                    }}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">אחראי / קבלן</label>
                  <input
                    type="text"
                    value={selectedItemForEdit.assignee || ''}
                    onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, assignee: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Slider for progress */}
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>עדכון מהיר בסרגל:</span>
                  <span className="font-mono font-bold text-emerald-400">{selectedItemForEdit.progressPercent}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedItemForEdit.progressPercent}
                  onChange={(e) => {
                    const prog = Number(e.target.value);
                    setSelectedItemForEdit({
                      ...selectedItemForEdit,
                      progressPercent: prog,
                      status: prog === 100 ? 'completed' : prog > 0 ? 'in_progress' : 'todo',
                    });
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-2 p-3 bg-slate-950 rounded-lg border border-slate-800">
                <input
                  type="checkbox"
                  id="editCriticalCheckbox"
                  checked={!!selectedItemForEdit.isCriticalPath}
                  onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, isCriticalPath: e.target.checked })}
                  className="rounded border-slate-700 text-amber-400 focus:ring-amber-400"
                />
                <label htmlFor="editCriticalCheckbox" className="text-xs text-slate-200 cursor-pointer">
                  פריט בנתיב הקריטי של הפרויקט
                </label>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">הערות נוספות</label>
                <textarea
                  rows={2}
                  value={selectedItemForEdit.notes || ''}
                  onChange={(e) => setSelectedItemForEdit({ ...selectedItemForEdit, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 resize-none focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteTimelineItem(selectedItemForEdit.id);
                    setSelectedItemForEdit(null);
                  }}
                  className="text-rose-400 hover:text-rose-300 text-xs"
                >
                  מחק פריט מהלו״ז
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedItemForEdit(null)}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                  >
                    ביטול
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                  >
                    עדכן שינויים
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
