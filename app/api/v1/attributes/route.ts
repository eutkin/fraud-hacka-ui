import {NextResponse} from "next/server"
import {Attribute} from "@/lib/types";

export const mockAttributes : Attribute[] = [
  {
    name: "id",
    type: "string",
    corr: false,
    group: "Остальное",
    system: true,
  },
  {
    name: "transaction_id",
    type: "string",
    corr: false,
    group: "Остальное",
    system: false,
  },
  {
    name: "timestamp",
    type: "string",
    corr: false,
    group: "Остальное",
    system: false,
  },
  {
    name: "transaction_type",
    type: "string",
    corr: false,
    group: "Остальное",
    system: false,
  },
  {
    name: "payment_channel",
    type: "string",
    corr: false,
    group: "Остальное",
    system: false,
  },
  {
    name: "amount",
    type: "int",
    corr: false,
    group: "Остальное",
    system: false,
  },
  {
    name: "sender_account",
    type: "string",
    corr: true,
    group: "О клиенте",
    system: false,
  },
  {
    name: "receiver_account",
    type: "string",
    corr: true,
    group: "О получателе",
    system: false,
  },
  {
    name: "merchant_category",
    type: "string",
    corr: false,
    group: "Остальное",
    system: false,
  },
  {
    name: "location",
    type: "string",
    corr: false,
    group: "Об устройстве",
    system: false,
  },
  {
    name: "device_used",
    type: "string",
    corr: false,
    group: "Об устройстве",
    system: false,
  },
  {
    name: "spending_deviation_score",
    type: "float",
    corr: false,
    group: "О клиенте",
    system: false,
  },
  {
    name: "velocity_score",
    type: "float",
    corr: false,
    group: "О клиенте",
    system: false,
  },
  {
    name: "geo_anomaly_score",
    type: "float",
    corr: false,
    group: "Об устройстве",
    system: false,
  },
  {
    name: "ip_address",
    type: "string",
    corr: true,
    group: "Об устройстве",
    system: false,
  },
  {
    name: "device_hash",
    type: "string",
    corr: true,
    group: "Об устройстве",
    system: false,
  },
  {
    name: "time_since_last_transaction",
    type: "string",
    corr: false,
    group: "О клиенте",
    system: false,
  },
  {
    name: "main_rule_id",
    type: "string",
    corr: false,
    group: "Остальное",
    system: true
  }
]

export async function GET(request: Request) {
  const {searchParams} = new URL(request.url)
  const corrOnly = searchParams.get("corr") === "true"

  const filtered = corrOnly ? mockAttributes.filter((attr) => attr.corr) : mockAttributes

  return NextResponse.json(filtered)
}
