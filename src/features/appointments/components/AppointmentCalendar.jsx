import { useLocale } from '@/shared/i18n';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Box, useTheme, Typography } from '@mui/material';
import { appointmentType } from './appointmentLocale';
import styled from 'styled-components';

const locales = {
    'en-US': enUS,
    ar,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

const StyledCalendarWrapper = styled(Box)`
  height: clamp(32rem, 68vh, 46rem);
  min-width: 0;
  padding: clamp(0.5rem, 2vw, 1.25rem);
  background-color: ${props => props.theme.palette.background.paper};

  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);

  border: 1px solid ${p => p.theme.palette.divider};
  .rbc-toolbar { gap: 12px; margin-block-end: 16px; }
  .rbc-toolbar .rbc-btn-group { display: flex; gap: 3px; padding: 3px; background: ${p => p.theme.palette.action.hover}; border-radius: 10px; }
  .rbc-toolbar .rbc-btn-group button { margin: 0; padding: 6px 10px; min-height: 36px; border: 0; border-radius: 7px; }
  @media (max-width: 720px) {
    .rbc-toolbar { display: grid; justify-items: stretch; grid-template-columns: minmax(0,1fr); gap: 6px; }
    .rbc-toolbar-label { grid-row: 1; text-align: start; padding: 0 0 4px; }
    .rbc-toolbar .rbc-btn-group button { flex: 1; padding-inline: 3px; }
    .rbc-header, .rbc-event-content { font-size: 0.72rem; }
    .rbc-event { padding-inline: 0.15rem; }
  }

  .rbc-calendar {
    font-family: inherit;
    color: ${props => props.theme.palette.text.primary};
  }

  .rbc-header {
    padding: 12px 0;
    font-weight: 700;
    color: ${props => props.theme.palette.text.secondary};
    background-color: ${props => props.theme.palette.action.hover};
    border-bottom: 2px solid ${props => props.theme.palette.divider};
  }

  .rbc-month-view,
  .rbc-time-view,
  .rbc-agenda-view {
    border-color: ${props => props.theme.palette.divider};
    background-color: ${props => props.theme.palette.background.paper};
  }

  .rbc-day-bg,
  .rbc-month-row,
  .rbc-time-slot,
  .rbc-timeslot-group,
  .rbc-agenda-view table {
    background-color: ${props => props.theme.palette.background.paper};
    border-color: ${props => props.theme.palette.divider};
  }

  .rbc-off-range-bg {
    background-color: ${props => props.theme.palette.action.disabledBackground};
  }

  .rbc-date-cell {
    color: ${props => props.theme.palette.text.primary};
  }

  .rbc-date-cell.rbc-off-range {
    color: ${props => props.theme.palette.text.disabled};
  }

  .rbc-show-more {
    color: ${props => props.theme.palette.primary.main};
    background-color: transparent;
  }

  .rbc-event {
    border-radius: 6px;
    border: none;
    padding: 2px 8px;
    font-size: 0.85rem;
    transition: transform 0.2s;
    &:hover {
      transform: scale(1.02);
      z-index: 5;
    }
  }

  .rbc-today {
    background-color: ${props => props.theme.palette.mode === 'dark'
      ? 'rgba(78, 205, 196, 0.08)'
      : 'rgba(53, 104, 84, 0.05)'};
  }

  .rbc-agenda-date-cell,
  .rbc-agenda-time-cell,
  .rbc-agenda-event-cell {
    color: ${props => props.theme.palette.text.primary};
    border-color: ${props => props.theme.palette.divider};
  }

  .rbc-time-content {
    border-color: ${props => props.theme.palette.divider};
  }

  .rbc-current-time-indicator {
    background-color: ${props => props.theme.palette.primary.main};
  }

  .rbc-selected {
    background-color: var(--sk-primary) !important;
  }

  .rbc-toolbar-label {
    font-weight: 700;
    font-size: 1.25rem;
    color: ${props => props.theme.palette.primary.main};
  }

  .rbc-toolbar .rbc-btn-group button {
    color: ${p => p.theme.palette.text.primary};
    background: transparent;
    font-weight: 600;
    &:hover { background: ${p => p.theme.palette.action.selected}; }
    &.rbc-active { background: ${p => p.theme.palette.primary.main}; color: ${p => p.theme.palette.primary.contrastText}; box-shadow: none; }
    &.rbc-active:hover { background: ${p => p.theme.palette.primary.dark}; }
    &:focus-visible { outline: 2px solid ${p => p.theme.palette.primary.main}; outline-offset: 1px; }
  }
`;

const EventComponent = ({ event }) => {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: "bold",
            color: 'white'
          }}>
            {event.title}
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.7rem' }}>
            {event.type}
        </Typography>
      </Box>
    );
};

export const AppointmentCalendar = ({
    appointments,
    onSelectEvent,
    onSelectSlot,
    date,
    view,
    onNavigate,
    onView
}) => {
    const { t, isRTL } = useLocale();
    const theme = useTheme();

    const events = appointments.map(apt => {
        const [year, month, day] = apt.appointmentDate.split('-').map(Number);
        const [startHour, startMin] = apt.startTime.split(':').map(Number);
        const [endHour, endMin] = apt.endTime.split(':').map(Number);

        return {
            id: apt.id,
            title: apt.patientName || t('Patient', 'المريض'),
            start: new Date(year, month - 1, day, startHour, startMin),
            end: new Date(year, month - 1, day, endHour, endMin),
            resource: apt,
            type: appointmentType(t, apt.type),
            status: apt.status
        };
    });

    const eventStyleGetter = (event) => {
        let backgroundColor = theme.palette.primary.dark;

        switch (event.status) {
            case 'completed': backgroundColor = '#2e7d32'; break;
            case 'cancelled': backgroundColor = '#d32f2f'; break;
            case 'no-show': backgroundColor = '#ed6c02'; break;
            case 'rescheduled': backgroundColor = '#9c27b0'; break;
        }

        return {
            style: {
                backgroundColor,
                opacity: 0.9,
            }
        };
    };

    return (
        <StyledCalendarWrapper>
            <Calendar
                localizer={localizer}
                culture={isRTL ? 'ar' : 'en-US'}
                rtl={isRTL}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                onSelectEvent={onSelectEvent}
                onSelectSlot={onSelectSlot}
                selectable={Boolean(onSelectSlot)}
                date={date}
                view={view}
                onNavigate={onNavigate}
                onView={onView}
                eventPropGetter={eventStyleGetter}
                components={{
                    event: EventComponent
                }}
                messages={{
                    today: t('Today', 'اليوم'),
                    previous: t('Back', 'السابق'),
                    next: t('Next', 'التالي'),
                    month: t('Month', 'شهر'),
                    week: t('Week', 'أسبوع'),
                    day: t('Day', 'يوم'),
                    agenda: t('Agenda', 'جدول المواعيد'),
                    date: t('Date', 'التاريخ'),
                    time: t('Time', 'الوقت'),
                    event: t('Event', 'الموعد'),
                    noEventsInRange: t('No appointments in this period', 'لا توجد مواعيد في هذه الفترة'),
                    showMore: (count) => t(`+${count} more`, `عرض ${count} أخرى`),
                }}
            />
        </StyledCalendarWrapper>
    );
};
