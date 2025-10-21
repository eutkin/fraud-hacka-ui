"use client"

import {useQuery} from "@tanstack/react-query"
import {useParams, useRouter} from "next/navigation"
import {AppHeader} from "@/components/app-header"
import {AppFooter} from "@/components/app-footer"
import {ProtectedRoute} from "@/components/protected-route"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {Label} from "@/components/ui/label"
import {Button} from "@/components/ui/button"
import {ConditionBuilder} from "@/components/condition-builder"
import {TimeWindowInput} from "@/components/time-window-input"
import {fetchCorrelations, fetchAttributes, fetchCorrelationById} from "@/lib/api"
import {ArrowLeft, Pencil} from "lucide-react"
import type React from "react";

export default function CorrelationCardPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const {data: correlation, isLoading} = useQuery({
    queryKey: ["correlations", "correlation-by-id"],
    queryFn: () => fetchCorrelationById(id),
  })

  const {data: attributes = []} = useQuery({
    queryKey: ["attributes"],
    queryFn: () => fetchAttributes(),
  })

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen flex-col">
          <AppHeader />
          <main className="flex-1 w-full py-6 px-4">
            <p>Корреляция загружается</p>
          </main>
          <AppFooter />
        </div>
      </ProtectedRoute>
    )
  }

  if (!correlation) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen flex-col">
          <AppHeader />
          <main className="flex-1 w-full py-6 px-4">
            <p>Корреляция не найдена</p>
          </main>
          <AppFooter />
        </div>
      </ProtectedRoute>
    )
  }

  const corrAttribute = attributes.find((attr) => attr.name === correlation?.corrAttribute)

  if (!correlation) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen flex-col">
          <AppHeader/>
          <main className="flex-1 container py-6">
            <p>Корреляция не найдена</p>
          </main>
          <AppFooter/>
        </div>
      </ProtectedRoute>
    )
  }


  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <AppHeader/>
        <main className="flex-1 container py-6 max-w-4xl">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.push("/correlations")}>
                  <ArrowLeft className="h-5 w-5"/>
                </Button>
                <h1 className="text-3xl font-bold">Карточка Корреляции</h1>
              </div>
              <Button onClick={() => router.push(`/correlations/${id}/edit`)}>
                <Pencil className="h-4 w-4 mr-2"/>
                Редактировать
              </Button>
            </div>


            <Card>
              <CardHeader>
                <CardTitle>Общая информация</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-base">Имя</Label>
                  <p className="text-sm text-muted-foreground">{correlation.name}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Функция корреляции</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-base">Функция расчета</Label>
                  <p className="text-sm text-muted-foreground">{correlation.calculationFunction}</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-base">Атрибут Корреляции</Label>
                  <p className="text-sm text-muted-foreground">{corrAttribute?.name || correlation.corrAttribute}</p>
                </div>

                <div className="space-y-2">
                  <Label className="text-base">Исторический фильтр</Label>
                  <div className="mt-2">
                    <ConditionBuilder value={correlation.historyFilter} onChange={() => {
                    }} attributes={attributes} readOnly/>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Временное окно</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <TimeWindowInput value={correlation.timeWindowSeconds || 0} onChange={() => {
                  }} readOnly/>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <AppFooter/>
      </div>
    </ProtectedRoute>
  )
}
