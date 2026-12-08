export const blogTimeZone = 'Asia/Kolkata'

export function publicationDay(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en', { timeZone: blogTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const part = (type: string) => parts.find(item => item.type === type)!.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function postDateTime(date: string): string {
  return `${date}T00:00:00+05:30`
}

export function formatPostDate(date: string): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
}
