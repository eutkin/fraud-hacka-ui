"use client"

import {useMemo, useState} from "react"
import {useQuery} from "@tanstack/react-query"
import {useRouter} from "next/navigation"
import {AppHeader} from "@/components/app-header"
import {AppFooter} from "@/components/app-footer"
import {ProtectedRoute} from "@/components/protected-route"
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table"
import {fetchTransactions, fetchAttributes, fetchRules} from "@/lib/api"
import {IdCard} from "lucide-react";
import {FilterInput} from "@/components/filter-input";
import {Button} from "@/components/ui/button";
import {FieldWithCopy} from "@/components/field-with-copy";
import {Rule} from "@/lib/types";

export default function TransactionsPage() {
  const router = useRouter()

  const [filters, setFilters] = useState<Record<string, string>>({})

  const {data: allAttributes = []} = useQuery({
    queryKey: ["attributes"],
    queryFn: () => fetchAttributes(),
  })

  const corrAttributes = allAttributes.filter(attribute => attribute.corr)

  const {data: transactions = []} = useQuery({
    queryKey: ["transactions"],
    queryFn: fetchTransactions,
    refetchInterval: 15000,
  })

  const {data: rules = []} = useQuery({
    queryKey: ["rules"],
    queryFn: fetchRules,
    refetchInterval: 15000,
  })

  console.log("rules from server", rules)

  const rulesById: Record<string, Rule> = useMemo(() => {
    const temp: Record<string, Rule> = {}
    rules.forEach(rule => temp[rule.id] = rule)
    return temp
  }, [rules.length])

  console.log("rules",rulesById)

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      return Object.entries(filters).every(([key, filterValue]) => {
        if (!filterValue) return true
        const value = String(transaction[key] || "").toLowerCase()
        return value.includes(filterValue.toLowerCase())
      })
    })
  }, [transactions, filters])

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <AppHeader/>
        <main className="flex-1 py-6">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold">Журнал Транзакций</h1>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead key="action-543251">
                      <div className="space-y-2">
                        <div>Карточка</div>
                      </div>
                    </TableHead>
                    <TableHead>
                      <FilterInput
                        value={filters["main_rule"] || ""}
                        onChange={(newValue) => setFilters({...filters, main_rule: newValue})}
                        label="main_rule_id"
                        placeholder="Фильтр..."
                      />
                    </TableHead>
                    <TableHead>
                      <FilterInput
                        value={filters["id"] || ""}
                        onChange={(newValue) => setFilters({...filters, id: newValue})}
                        label="id"
                        placeholder="Фильтр..."
                      />
                    </TableHead>
                    <TableHead>
                      <FilterInput
                        value={filters["timestamp"] || ""}
                        onChange={(newValue) => setFilters({...filters, timestamp: newValue})}
                        label="timestamp"
                        placeholder="Фильтр..."
                      />
                    </TableHead>
                    {corrAttributes.slice(0, 3).map((attr) => (
                      <TableHead key={attr.name}>
                        <FilterInput
                          value={filters[attr.name] || ""}
                          onChange={(newValue) => setFilters({...filters, [attr.name]: newValue})}
                          label={attr.name}
                          placeholder="Фильтр..."
                        />
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7 + corrAttributes.length} className="h-24 text-center">
                        Нет данных
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTransactions.map((transaction, index) => (
                      <TableRow
                        key={transaction.id}
                        className={`hover:bg-accent/50 ${index % 2 === 1 ? "bg-muted/50" : ""}`}
                      >
                        <TableCell>
                          <div className="relative cursor-pointer">
                            <Button className="cursor-pointer"
                                    onClick={() => router.push(`/transactions/${transaction.id}`)}>
                              <IdCard size={48}/>
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-s">
                          <FieldWithCopy textToCopy={transaction.main_rule_id}/>
                        </TableCell>
                        <TableCell className="font-mono text-s">
                          <FieldWithCopy textToCopy={transaction.id}/>
                        </TableCell>
                        <TableCell>{new Date(transaction.timestamp).toLocaleString("ru-RU")}</TableCell>
                        {corrAttributes.slice(0, 3).map((attr) => (
                          <TableCell key={attr.name} className="max-w-[200px] truncate">
                            <FieldWithCopy textToCopy={String(transaction[attr.name] ?? "-")}/>
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </main>
        <AppFooter/>
      </div>
    </ProtectedRoute>
  )
}
