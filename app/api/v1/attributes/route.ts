import {NextResponse} from "next/server"

export const mockAttributes = [
  {
    name: "id",
    type: "string",
    corr: false,
    group: "Остальное"
  },
  {
    name: "transaction_id",
    type: "string",
    corr: false,
    group: "Остальное",
  },
  {
    name: "timestamp",
    type: "string",
    corr: false,
    group: "Остальное",
  },
  {
    id: "transaction_type",
    name: "Тип события",
    type: "string",
    corr: false,
    group: "Остальное",
  },
  {
    name: "payment_channel",
    type: "string",
    corr: false,
    group: "Остальное",
  },
  {
    name: "amount",
    type: "int",
    corr: false,
    group: "Остальное",
  },
  {
    name: "sender_account",
    type: "string",
    corr: true,
    group: "О Клиенте",
  },
  {
    name: "receiver_account",
    type: "string",
    corr: true,
    group: "О Получателе",
  },
  {
    name: "merchant_category",
    type: "string",
    corr: false,
    group: "Остальное"
  },
  {
    name: "location",
    type: "string",
    corr: false,
    group: "Об Устройстве"
  },
  {
    name: "device_used",
    type: "string",
    corr: false,
    group: "Об Устройстве"
  },
  {
    name: "spending_deviation_score",
    type: "float",
    corr: false,
    group: "О Клиенте"
  },
  {
    name: "velocity_score",
    type: "float",
    corr: false,
    group: "О Клиенте"
  },
  {
    name: "geo_anomaly_score",
    type: "float",
    corr: false,
    group: "Об Устройстве"
  },
  {
    name: "ip_address",
    type: "string",
    corr: true,
    group: "Об Устройстве"
  },
  {
    name: "device_hash",
    type: "string",
    corr: true,
    group: "Об Устройстве"
  },
  {
    name: "time_since_last_transaction",
    type: "string",
    corr: false,
    group: "Об Клиенте"
  }
]

export async function GET(request: Request) {
  const {searchParams} = new URL(request.url)
  const corrOnly = searchParams.get("corr") === "true"

  const filtered = corrOnly ? mockAttributes.filter((attr) => attr.corr) : mockAttributes

  return NextResponse.json(filtered)
}
