export function safeDestination(value: string | null | undefined): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/dashboard";
}
