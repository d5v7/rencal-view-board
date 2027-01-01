import {
  type CalendarEvent,
  cn,
  displaySettings,
  epochDay,
  eventsInRange,
  mountView,
  startOfWeek,
  today,
  typography,
} from "@rencomputer/rencal-sdk"
import { computed, Scroll, Text, View } from "nsh"

import { BoardCard } from "./BoardCard"

const titles = ["Yesterday", "Today", "Tomorrow", "This Week"]

function Column(props: { index: number; events: () => readonly CalendarEvent[] }) {
  const count = computed(() => props.events().filter((event) => !event.transient).length)
  return (
    <View class={cn("flex-1 min-w-0", props.index !== 3 && "border-r border-border")}>
      <View
        class={cn(
          "flex-row items-center justify-between px-3 py-2 border-b border-border",
          props.index === 1 && "bg-accent",
        )}
      >
        <Text
          class={cn(
            typography.numericalSm(),
            "font-medium uppercase tracking-wide text-muted-foreground",
          )}
        >
          {titles[props.index]}
        </Text>
        <Text class={cn(typography.numericalSm(), "text-muted-foreground")}>{count() || ""}</Text>
      </View>
      <Scroll class="flex-1 min-h-0">
        <Each of={props.events()} key={(event) => event.key}>
          {(event, index) => (
            <BoardCard
              event={event}
              showDate={props.index === 3}
              last={() => index() === props.events().length - 1}
            />
          )}
        </Each>
        <If when={!props.events().length}>
          <Text class={cn(typography.numerical(), "text-muted-foreground text-center py-8")}>—</Text>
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
