import { NextResponse } from "next/server"
import {mockAttributes} from "@/app/api/v1/attributes/route";


export async function GET(request: Request, { params }: { params: { name: string } }) {
  const attribute = mockAttributes.find((attr) => attr.name === params.name)

  if (!attribute) {
    return NextResponse.json({ error: "Attribute not found" }, { status: 404 })
  }

  return NextResponse.json(attribute)
}
