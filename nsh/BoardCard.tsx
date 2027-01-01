import {
  type CalendarEvent,
  cn,
  dateInViewerZone,
  dimmed,
  displaySettings,
  formatMonth,
  formatShortDate,
  formatTime,
  isSameDay,
  openEvent,
  Tooltip,
  typography,
} from "@rencomputer/rencal-sdk"
import { Image, Text, token, View, type ViewRef } from "nsh"
import { siGooglemeet, siJitsi, siProton, siWebex, siZoom } from "simple-icons"

import { displayLocation, findMeeting, type MeetingProvider } from "../src/meeting"
import locationIcon from "./icons/location.svg"
import videoIcon from "./icons/video.svg"

const brands: Partial<Record<MeetingProvider, { path: string; hex: string }>> = {
  "Google Meet": siGooglemeet,
  Zoom: siZoom,
  Jitsi: siJitsi,
  Webex: siWebex,
  "Proton Meet": siProton,
}

function brandIcon({ path, hex }: { path: string; hex: string }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${hex}"><path d="${path}"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function MeetingIcon(props: { provider: MeetingProvider; color: () => string }) {
  const brand = () => brands[props.provider]
  return (
    <Image
      src={brand() ? brandIcon(brand()!) : videoIcon}
      accessibilityLabel={props.provider}
      class="size-3.5 shrink-0"
      style={{ objectFit: "contain", tintColor: brand() ? undefined : props.color() }}
    />
  )
}

function timeRange(event: CalendarEvent) {
  if (event.start.kind === "date") return "All day"
  const { timeFormat } = displaySettings()
  const time = (at: CalendarEvent["start"]) => formatTime(at, timeFormat)
  if (isSameDay(event.start, event.end)) return `${time(event.start)} - ${time(event.end)}`
  const day = (at: CalendarEvent["start"]) => {
    const date = dateInViewerZone(at)
    return `${formatMonth(date, "short")} ${date.day},`
  }
  return `${day(event.start)} ${time(event.start)} - ${day(event.end)} ${time(event.end)}`
}

/** The card of `src/BoardCard.tsx`. NSH views can't open links, so its meeting isn't a button. */
export function BoardCard(props: {
  event: () => CalendarEvent
  showDate: boolean
  last: () => boolean
}) {
  let ref: ViewRef | undefined
  const event = props.event
  const meeting = () => findMeeting(event())
  const location = () => displayLocation(event().location, meeting())
  const declined = () => event().rsvp === "declined"
  const faded = () =>
    declined() || event().rsvp === "needs-action" || (dimmed() && !event().transient)
  const metaColor = () =>
    String(token(event().selected ? "selected-foreground" : "muted-foreground"))
  const meta = () => ({ color: metaColor() })
  const struck = () => declined() && "line-through"

  // Events being created or dragged, as renCal's own views draw them.
  const surface = () => {
    const { paint, transient } = event()
    if (transient === "draft")
      return {
        borderWidth: 1,
        borderStyle: "dashed" as const,
        borderColor: paint.color,
        backgroundColor: `${paint.color}26`,
      }
    return transient ? { backgroundColor: paint.fill } : {}
  }

  return (
    <View
      ref={ref}
      class={cn(
        "flex-row gap-2 py-2 pl-3 pr-2",
        !props.last() && "border-b border-border",
        event().selected ? "bg-selected" : "hover:bg-hover",
      )}
      style={{ opacity: faded() ? 0.5 : 1, ...surface() }}
      onPress={() => void openEvent(event(), ref)}
    >
      <View class="w-[3px] shrink-0 self-stretch" style={{ backgroundColor: event().paint.color }} />
      <View class="flex-1 min-w-0 gap-[3px]">
        <Text
          class={cn(
            typography.body(),
            "font-medium",
            event().selected && "text-selected-foreground",
            !event().summary && "text-muted-foreground",
            struck(),
          )}
          style={event().transient ? { color: event().paint.foreground } : undefined}
        >
          {event().summary || "Untitled event"}
        </Text>
        <View class="flex-row flex-wrap items-center gap-x-1.5 gap-y-1">
          <If when={props.showDate}>
            <Text class={cn(typography.numerical(), struck())} style={meta()}>
              {formatShortDate(event().start)} ·
            </Text>
          </If>
          <View class="flex-row items-center gap-1 max-w-full">
            <If when={meeting()}>
              {(found) => <MeetingIcon provider={found().provider} color={metaColor} />}
            </If>
            <Text class={cn(typography.numerical(), "min-w-0", struck())} style={meta()}>
              {timeRange(event())}
            </Text>
          </View>
          <If when={location()}>
            {(place) => (
              <View
                class="w-full flex-row items-center gap-1"
                tooltip={<Tooltip label={place()} delay={500} />}
              >
                <Image
                  src={locationIcon}
                  class="size-3.5 shrink-0"
                  style={{ objectFit: "contain", tintColor: metaColor() }}
                />
                <Text
                  class={cn(typography.caption(), "flex-1 min-w-0 truncate", struck())}
                  style={meta()}
                >
                  {place()}
                </Text>
              </View>
            )}
          </If>
        </View>
      </View>
    </View>
  )
}
