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
import { ConditionBuilder } from "@/components/condition-builder"
import { fetchRules, fetchAttributes, updateRule } from "@/lib/api"
import { validateRuleName, validatePriority, validateCondition } from "@/lib/validation"
import { useToast } from "@/hooks/use-toast"
import { ArrowLeft } from "lucide-react"
import type { ConditionNode } from "@/lib/types"

export default function RuleEditPage() {
  const params = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const id = params.id as string

  const { data: rules = [] } = useQuery({
    queryKey: ["rules"],
    queryFn: fetchRules,
  })

  const { data: attributes = [] } = useQuery({
    queryKey: ["attributes"],
    queryFn: () => fetchAttributes(),
  })

  const rule = rules.find((r) => r.id === id)

  const [name, setName] = useState("")
  const [priority, setPriority] = useState("")
  const [condition, setCondition] = useState<ConditionNode>({
    type: "node",
    id: "root",
    logic: "AND",
    children: [],
  })

  const [nameError, setNameError] = useState<string | null>(null)
  const [priorityError, setPriorityError] = useState<string | null>(null)
  const [conditionError, setConditionError] = useState<string | null>(null)

  useEffect(() => {
    if (rule) {
      setName(rule.name)
      setPriority(rule.priority.toString())
      setCondition(rule.condition)
    }
  }, [rule])

  const updateMutation = useMutation({
    mutationFn: (data: any) => updateRule(id, data),
    onSuccess: (data) => {
      console.log("[v0] Rule updated, priority:", data.priority)
      queryClient.invalidateQueries({ queryKey: ["rules"] })
      toast({
        title: "Успешно",
        description: "Правило обновлено",
      })
      router.push(`/rules/${id}`)
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить правило",
        variant: "destructive",
      })
    },
  })

  const handleNameChange = (value: string) => {
    setName(value)
    const error = validateRuleName(value)
    setNameError(error)
  }

  const handlePriorityChange = (value: string) => {
    setPriority(value)
    const error = validatePriority(value)
    setPriorityError(error)
  }

  const handleConditionChange = (value: ConditionNode) => {
    setCondition(value)
    const error = validateCondition(value)
    setConditionError(error)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const nameErr = validateRuleName(name)
    const priorityErr = validatePriority(priority)
    const conditionErr = validateCondition(condition)

    setNameError(nameErr)
    setPriorityError(priorityErr)
    setConditionError(conditionErr)

    if (nameErr || priorityErr || conditionErr) {
      toast({
        title: "Ошибка валидации",
        description: "Пожалуйста, исправьте ошибки в форме",
        variant: "destructive",
      })
      return
    }

    updateMutation.mutate({
      name,
      priority: Number.parseInt(priority),
      condition,
    })
  }

  if (!rule) {
    return (
      <ProtectedRoute>
        <div className="flex min-h-screen flex-col">
          <AppHeader />
          <main className="flex-1 w-full py-6 px-4">
            <p>Правило не найдено</p>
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
              <Button type="button" variant="ghost" size="icon" onClick={() => router.push(`/rules/${id}`)}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <h1 className="text-3xl font-bold">Редактирование Правила</h1>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Общая информация</CardTitle>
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
                    <Label htmlFor="priority" className="text-base font-semibold">
                      Приоритет
                    </Label>
                    <Input
                      id="priority"
                      type="number"
                      value={priority}
                      onChange={(e) => handlePriorityChange(e.target.value)}
                      required
                      className={`max-w-xs ${priorityError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                    />
                    {priorityError && <p className="text-sm text-red-500">{priorityError}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-base font-semibold">Рекомендуемое действие</Label>
                    <div className="text-sm text-muted-foreground">{rule.recommended_action} (не редактируется)</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Условие сработки</CardTitle>
              </CardHeader>
              <CardContent>
                <ConditionBuilder value={condition} onChange={handleConditionChange} attributes={attributes} />
                {conditionError && <p className="text-sm text-red-500 mt-2">{conditionError}</p>}
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button type="submit" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? "Сохранение..." : "Сохранить"}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push(`/rules/${id}`)}>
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