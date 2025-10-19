"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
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
import { fetchAttributes, fetchCorrelationFunctions, createCorrelationAttribute } from "@/lib/api"
import { validateCorrelationName, validateCondition, validateTimeWindow } from "@/lib/validation"
import { useToast } from "@/hooks/use-toast"
import type { ConditionNode } from "@/lib/types"
import { v4 as uuidv4 } from "uuid"
import { ArrowLeft } from "lucide-react"

export default function CreateCorrelationPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const [name, setName] = useState("")
  const [calculationFunction, setCalculationFunction] = useState("")
  const [corrAttribute, setCorrAttribute] = useState("")
  const [timeWindowSeconds, setTimeWindowSeconds] = useState(3600)
  const [condition, setCondition] = useState<ConditionNode>({
    type: "node",
    id: uuidv4(),
    logic: "AND",
    children: [
      {
        type: "leaf",
        id: uuidv4(),
        left: "",
        operator: "=",
        right: "",
      },
    ],
  })

  const [nameError, setNameError] = useState<string | null>(null)
  const [functionError, setFunctionError] = useState<string | null>(null)
  const [attributeError, setAttributeError] = useState<string | null>(null)
  const [conditionError, setConditionError] = useState<string | null>(null)
  const [timeWindowError, setTimeWindowError] = useState<string | null>(null)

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

  const createMutation = useMutation({
    mutationFn: createCorrelationAttribute,
    onSuccess: (data) => {
      console.log("[v0] Correlation created, id:", data.id)
      queryClient.invalidateQueries({ queryKey: ["correlation-attributes"] })
      toast({
        title: "Успешно",
        description: "Корреляция создана",
      })
      router.push("/correlations")
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось создать корреляцию",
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

  const handleAttributeChange = (value: string) => {
    setCorrAttribute(value)
    setAttributeError(value ? null : "Выберите атрибут корреляции")
  }

  const handleConditionChange = (value: ConditionNode) => {
    setCondition(value)
    const error = validateCondition(value)
    setConditionError(error)
  }

  const handleTimeWindowChange = (value: number) => {
    setTimeWindowSeconds(value)
    const error = validateTimeWindow(value)
    setTimeWindowError(error)
  }

  const handleSave = () => {
    const nameErr = validateCorrelationName(name)
    const functionErr = calculationFunction ? null : "Выберите функцию расчета"
    const attributeErr = corrAttribute ? null : "Выберите атрибут корреляции"
    const conditionErr = validateCondition(condition)
    const timeWindowErr = validateTimeWindow(timeWindowSeconds)

    setNameError(nameErr)
    setFunctionError(functionErr)
    setAttributeError(attributeErr)
    setConditionError(conditionErr)
    setTimeWindowError(timeWindowErr)

    if (nameErr || functionErr || attributeErr || conditionErr || timeWindowErr) {
      toast({
        title: "Ошибка валидации",
        description: "Пожалуйста, исправьте ошибки в форме",
        variant: "destructive",
      })
      return
    }

    createMutation.mutate({
      name,
      calculation_function: calculationFunction,
      corr_attribute: corrAttribute,
      time_window_seconds: timeWindowSeconds,
      condition,
    })
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen flex-col">
        <AppHeader />
        <main className="flex-1 w-full py-6 px-4">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => router.push("/correlations")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-3xl font-bold">Создание Атрибута Корреляции</h1>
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
                        <SelectValue placeholder="Выберите функцию" />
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
                    <Label htmlFor="corr-attr" className="text-base font-semibold">
                      Атрибут Корреляции
                    </Label>
                    <Select value={corrAttribute} onValueChange={handleAttributeChange}>
                      <SelectTrigger
                        id="corr-attr"
                        className={`max-w-md ${attributeError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                      >
                        <SelectValue placeholder="Выберите атрибут" />
                      </SelectTrigger>
                      <SelectContent>
                        {corrAttributes.map((attr) => (
                          <SelectItem key={attr.id} value={attr.id}>
                            {attr.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {attributeError && <p className="text-sm text-red-500">{attributeError}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Исторический фильтр</CardTitle>
              </CardHeader>
              <CardContent>
                <ConditionBuilder value={condition} onChange={handleConditionChange} attributes={attributes} />
                {conditionError && <p className="text-sm text-red-500 mt-2">{conditionError}</p>}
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
              <Button onClick={handleSave} disabled={createMutation.isPending}>
                {createMutation.isPending ? "Сохранение..." : "Сохранить"}
              </Button>
              <Button variant="outline" onClick={() => router.push("/correlations")}>
                Отменить
              </Button>
            </div>
          </div>
        </main>
        <AppFooter />
      </div>
    </ProtectedRoute>
  )
}