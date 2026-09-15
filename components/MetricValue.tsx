/** “60+”, “6 weeks”, “2,1 млн”, “4.8★”: the figure at full size, the unit after it smaller. */
export function MetricValue({ value }: { value: string }) {
  const match = value.match(/^([\d\s.,]*\d)(.*)$/)
  if (!match || !match[2]) return <>{value}</>
  return <>{match[1]}<small>{match[2]}</small></>
}
