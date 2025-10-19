"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useParams, useRouter } from "next/navigation"
import { AppHeader } from "@/components/app-header"
import { AppFooter } from "@/components/app-footer"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ConditionBuilder } from "@/components/condition-builder"
import { TimeWindowInput } from "@/components/time-window-input"
import {
  fetchCorrelations,
  fetchAttributes,
  fetchCorrelationFunctions,
  updateCorrelation,
} from "@/lib/api"
import { validateCorrelationName, validateCondition, validateTimeWindow } from "@/lib/validation"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft } from "lucide-react"
import type { ConditionNode } from "@/lib/types"

export default function CorrelationEditPage() {
  const params = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const id = params.id as string

  const { data: correlations = [] } = useQuery({
    queryKey: ["correlations"],
    queryFn: fetchCorrelations,
  })

  const { data: attributes = [] } = useQuery({
    queryKey: ["attributes"],
    queryFn: () => fetchAttributes(),
  })

  const { data: corrAttributes = [] } = useQuery({
    queryKey: ["attributes", "corr"],
    queryFn: () => fetchAttributes(true),
  })

  const { data: functions = [] } = useQuery({
    queryKey: ["correlation-functions"],
    queryFn: fetchCorrelationFunctions,
  })

  const correlation = correlations.find((c) => c.id === id)!!

  const [name, setName] = useState(correlation.name)
  const [calculationFunction, setCalculationFunction] = useState(correlation.calculation_function)
  const [corrAttribute, setCorrAttribute] = useState(correlation.corr_attribute)
  const [timeWindowSeconds, setTimeWindowSeconds] = useState(correlation.time_window_seconds)
  const [historyFilter, setHistoryFilter] = useState<ConditionNode>(correlation.history_filter)

  const [nameError, setNameError] = useState<string | null>(null)
  const [functionError, setFunctionError] = useState<string | null>(null)
  const [historyFilterError, setHistoryFilterError] = useState<string | null>(null)
  const [timeWindowError, setTimeWindowError] = useState<string | null>(null)

  useEffect(() => {
    if (correlation) {
      setName(correlation.name)
      setCalculationFunction(correlation.calculation_function)
      setCorrAttribute(correlation.corr_attribute)
      setTimeWindowSeconds(correlation.time_window_seconds)
      setHistoryFilter(correlation.history_filter)
    }
  }, [correlation])

  const updateMutation = useMutation({
    mutationFn: (data: any) => updateCorrelation(id, data),
    onSuccess: (data) => {
      console.log("[v0] Correlation updated, id:", data.id)
      queryClient.invalidateQueries({ queryKey: ["correlations"] })
      toast({
        title: "Успешно",
        description: "Корреляция обновлена",
      })
      router.push(`/correlations/${id}`)
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить корреляцию",
        variant: "destructive",
      })
    },
  })

  const handleNameChange = (value: string) => {
    setName(value)
    const error = validateCorrelationName(value)
    setNameError(error)
  }

  const handleFunctionChange = (value: string) => {
    setCalculationFunction(value)
    setFunctionError(value ? null : "Выберите функцию расчета")
  }

  const handleConditionChange = (value: ConditionNode) => {
    setHistoryFilter(value)
    const error = validateCondition(value)
    setHistoryFilterError(error)
  }

  const handleTimeWindowChange = (value: number) => {
    setTimeWindowSeconds(value)
    const error = validateTimeWindow(value)
    setTimeWindowError(error)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const nameErr = validateCorrelationName(name)
    const functionErr = calculationFunction ? null : "Выберите функцию расчета"
    const conditionErr = validateCondition(historyFilter)
    const timeWindowErr = validateTimeWindow(timeWindowSeconds)

    setNameError(nameErr)
    setFunctionError(functionErr)
    setHistoryFilterError(conditionErr)
    setTimeWindowError(timeWindowErr)

    if (nameErr || functionErr || conditionErr || timeWindowErr) {
      toast({
        title: "Ошибка валидации",
        description: "Пожалуйста, исправьте ошибки в форме",
        variant: "destructive",
      })
      return
    }

    updateMutation.mutate({
      name,
      calculation_function: calculationFunction,
      time_window_seconds: timeWindowSeconds,
      history_filter : historyFilter,
    })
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

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <main className="flex-1 w-full py-6 px-4">
          <form onSubmit={handleSubmit} className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
              <Button type="button" variant="ghost" size="icon" onClick={() => router.push(`/correlations/${id}`)}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-3xl font-bold">Редактирование Корреляции</h1>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Информация</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-base font-semibold">
                      Имя
                    </Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      required
                      className={`max-w-md ${nameError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                    />
                    {nameError && <p className="text-sm text-red-500">{nameError}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="function" className="text-base font-semibold">
                      Функция расчета
                    </Label>
                    <Select value={calculationFunction} onValueChange={handleFunctionChange}>
                      <SelectTrigger
                        id="function"
                        className={`max-w-md ${functionError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {functions.map((func) => (
                          <SelectItem key={func.id} value={func.name}>
                            {func.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {functionError && <p className="text-sm text-red-500">{functionError}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base font-semibold">Атрибут Корреляции</Label>
                    <div className="text-sm text-muted-foreground">
                      {corrAttributes.find((a) => a.id === corrAttribute)?.name || corrAttribute} (не редактируется)
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Исторический фильтр</CardTitle>
              </CardHeader>
              <CardContent>
                <ConditionBuilder value={historyFilter} onChange={handleConditionChange} attributes={attributes} />
                {historyFilterError && <p className="text-sm text-red-500 mt-2">{historyFilterError}</p>}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>От текущего:</CardTitle>
              </CardHeader>
              <CardContent>
                <TimeWindowInput value={timeWindowSeconds} onChange={handleTimeWindowChange} />
                {timeWindowError && <p className="text-sm text-red-500 mt-2">{timeWindowError}</p>}
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Сохранение..." : "Сохранить"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push(`/correlations/${id}`)}>
                Отмена
              </Button>
            </div>
          </form>
        </main>
        <AppFooter />
      </div>
    </ProtectedRoute>
  )
}