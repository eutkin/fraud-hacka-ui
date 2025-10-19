import {NextResponse} from "next/server"
import {MOCK_TRANSACTIONS} from "@/app/api/v1/transactions/route";


export async function GET(request: Request, { params }: { params: { id: string } }) {
  console.log("Дай транзакцию", params.id)
  const transaction = MOCK_TRANSACTIONS.find((trx) => trx.id === params.id)

  if (!transaction) {
    return NextResponse.json({ error: "Transaction not found" }, { status: 404 })
  }

  return NextResponse.json(transaction)
}
