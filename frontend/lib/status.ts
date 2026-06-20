import type { DeviceStatus } from "@/types/domain";

export function getStatusLabel(status: DeviceStatus): string {
  switch (status) {
    case "running":
      return "稼働中";
    case "reserved":
      return "予約あり";
    case "maintenance":
      return "メンテ中";
    case "stopped":
      return "停止中";
    case "empty":
      return "空き";
  }
}
