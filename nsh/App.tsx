import {
  type CalendarEvent,
  cn,
  dimmed,
  displaySettings,
  epochDay,
  eventsInRange,
  formatShortDate,
  formatTime,
  isSameDay,
  mountView,
  openEvent,
  startOfWeek,
  today,
  typography,
} from "@rencomputer/rencal-sdk"
import { computed, Scroll, Text, View, type ViewRef } from "nsh"

const titles = ["Yesterday", "Today", "Tomorrow", "This Week"]

function timeRange(event: CalendarEvent) {
  if (event.start.kind === "date") return "All day"
  const { timeFormat } = displaySettings()
  const same = isSameDay(event.start, event.end)
  const format = (time: CalendarEvent["start"]) =>
    (same ? "" : formatShortDate(time) + " ") + formatTime(time, timeFormat)
  return format(event.start) + " – " + format(event.end)
}

function Card(props: { event: () => CalendarEvent; showDate: boolean }) {
  let ref: ViewRef | undefined
  const event = props.event
  return (
    <View
      ref={ref}
      class={cn(
        "flex-row gap-3 px-3 py-1.5 border-b border-border hover:bg-hover",
        event().selected && "bg-selected",
      )}
      style={{ opacity: dimmed() && !event().transient ? 0.45 : 1 }}
      onPress={() => void openEvent(event(), ref)}
    >
      <View class="w-[3px] self-stretch" style={{ backgroundColor: event().paint.color }} />
      <View class="flex-1 min-w-0">
        <If when={props.showDate}>
          <Text class={cn(typography.numericalSm(), "text-muted-foreground")}>
            {formatShortDate(event().start)}
          </Text>
        </If>
        <Text
          class={cn(
            typography.body(),
            "font-medium",
            event().status === "cancelled" && "line-through",
          )}
        >
          {event().summary || "Untitled event"}
        </Text>
        <Text class={cn(typography.caption(), "text-muted-foreground")}>{timeRange(event())}</Text>
        <If when={event().location}>
          <Text class={cn(typography.caption(), "text-muted-foreground truncate")}>
            {event().location}
          </Text>
        </If>
      </View>
    </View>
  )
}

function Column(props: { index: number; events: () => readonly CalendarEvent[] }) {
  const count = computed(() => props.events().filter((event) => !event.transient).length)
  return (
    <View class={cn("flex-1 min-w-0", props.index !== 3 && "border-r border-border")}>
      <View
        class={cn(
          "flex-row justify-between px-3 py-2 border-b border-border",
          props.index === 1 ? "bg-accent text-accent-foreground" : "text-muted-foreground",
        )}
      >
        <Text class={typography.numericalSm()}>{titles[props.index]}</Text>
        <Text class={typography.numericalSm()}>{count() || ""}</Text>
      </View>
      <Scroll class="flex-1 min-h-0">
        <Each of={props.events()} key={(event) => event.key}>
          {(event) => <Card event={event} showDate={props.index === 3} />}
        </Each>
        <If when={!props.events().length}>
          <Text class={cn(typography.caption(), "text-muted-foreground text-center py-8")}>—</Text>
        </If>
      </Scroll>
    </View>
  )
}

function Board() {
  const yesterday = computed(() => today().subtract({ days: 1 }))
  const end = computed(() => {
    const nextWeek = startOfWeek(today(), displaySettings().firstDayOfWeek).add({ days: 7 })
    // Tomorrow still has a column on the last day of the week.
    return epochDay(nextWeek) > epochDay(today()) + 1 ? nextWeek : today().add({ days: 2 })
  })
  const events = eventsInRange(yesterday, end)
  const columns = computed(() => {
    const buckets: CalendarEvent[][] = titles.map(() => [])
    const first = epochDay(yesterday())
    for (const event of events()) {
      const offset = epochDay(event.firstDay) - first
      if (offset >= 0) buckets[Math.min(3, offset)].push(event)
    }
    return buckets
  })
  return (
    <View class="flex-1 flex-row bg-background text-foreground border-t border-border">
      <Column index={0} events={() => columns()[0]} />
      <Column index={1} events={() => columns()[1]} />
      <Column index={2} events={() => columns()[2]} />
      <Column index={3} events={() => columns()[3]} />
    </View>
  )
}

mountView(Board)
