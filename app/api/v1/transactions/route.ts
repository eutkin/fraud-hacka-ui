import { NextResponse } from "next/server"
import { v4 as uuidv4} from "uuid"
import {randomInt} from "crypto";

function generateRandomString(length: number) {
  return Math.random()
    .toString(36)
    .substring(2, length + 2)
}

function generateDPAN() {
  return `4532${Math.floor(Math.random() * 1000000000000)
    .toString()
    .padStart(12, "0")}`
}

function generateBankAccount() {
  return `40817810${Math.floor(Math.random() * 1000000000000)
    .toString()
    .padStart(12, "0")}`
}

const eventTypes = ["PAYMENT", "SESSION_SIGN"]
const channels = ["WEB", "MOBILE", "ISSUER", "ACQUIRER"]

const mockTransactions = Array.from({ length: 50 }, (_, i) => {
  const timestamp = new Date(Date.now() - Math.random() * 86400000).toISOString()

  return {
    id: uuidv4(),
    timestamp,
    "transaction_id": generateRandomString(16), // Клиентский ID транзакции
    "transaction_type": eventTypes[Math.floor(Math.random() * eventTypes.length)], // Тип события
    "payment_channel": channels[Math.floor(Math.random() * channels.length)], // Канал
    "amount": Math.floor(Math.random() * 10000000), // Сумма транзакции (в копейках)
    "sender_account": generateDPAN(), // Идентификатор клиента (DPAN)
    "receiver_account": generateBankAccount(), // Номер счета получателя
    "device_hash": generateRandomString(32), // Идентификатор устройства
    "ip_address": `${randomInt(10, 127)}.${randomInt(10, 127)}.${randomInt(10, 127)}.${randomInt(10, 127)}`,
    "velocity_score": -0.21,
    "location": "Moscow"
  }
})

export async function GET() {
  return NextResponse.json(mockTransactions)
}
