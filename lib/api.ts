import type { Attribute, Correlation, CorrelationFunction, Rule, Transaction } from "./types"

const API_BASE = "/api/v1"

export async function fetchAttributes(corrOnly?: boolean): Promise<Attribute[]> {
  const url = corrOnly ? `${API_BASE}/attributes?corr=true` : `${API_BASE}/attributes`
  const response = await fetch(url)
  if (!response.ok) throw new Error("Failed to fetch attributes")
  return response.json()
}

export async function fetchCorrelations(): Promise<Correlation[]> {
  const response = await fetch(`${API_BASE}/correlations`)
  if (!response.ok) throw new Error("Failed to fetch correlation attributes")
  return response.json()
}

export async function fetchCorrelationById(id: string): Promise<Correlation> {
  const response = await fetch(`${API_BASE}/correlations/${id}`)
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Correlation not found")
    }
    throw new Error("Failed to fetch correlation")
  }
  return response.json()
}

export async function deleteCorrelation(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/correlations/${id}`, {
    method: "DELETE",
  })
  if (!response.ok) throw new Error("Failed to delete correlation attribute")
}

// Возвращаемый тип изменен на Correlation в соответствии со спецификацией
export async function createCorrelation(data: Omit<Correlation, "id">): Promise<Correlation> {
  const response = await fetch(`${API_BASE}/correlations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Предполагается, что data соответствует обновленному интерфейсу Correlation
    // или преобразование будет происходить до вызова этой функции
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error("Failed to create correlation")
  return response.json() // Ожидается Correlation объект
}

export async function fetchCorrelationFunctions(): Promise<CorrelationFunction[]> {
  const response = await fetch(`${API_BASE}/correlation_functions`)
  if (!response.ok) throw new Error("Failed to fetch correlation functions")
  return response.json()
}

export async function fetchRules(): Promise<Rule[]> {
  const response = await fetch(`${API_BASE}/rules`)
  if (!response.ok) throw new Error("Failed to fetch rules")
  return response.json()
}

export async function fetchRuleById(id: string): Promise<Rule> {
  const response = await fetch(`${API_BASE}/rules/${id}`)
  if (!response.ok) throw new Error("Failed to fetch rule")
  return response.json()
}

export async function deleteRule(id: string): Promise<void> {
  const response = await fetch(`${API_BASE}/rules/${id}`, {
    method: "DELETE",
  })
  if (!response.ok) throw new Error("Failed to delete rule")
}

// Возвращаемый тип изменен на void в соответствии со спецификацией
export async function createRule(data: Omit<Rule, "id">): Promise<void> {
  const response = await fetch(`${API_BASE}/rules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error("Failed to create rule")
  // Спецификация: 201 без тела
  if (!response.ok) throw new Error("Failed to create rule") // Проверка статуса, но не парсинг тела
}

// Возвращаемый тип изменен на Rule в соответствии со спецификацией
export async function updateRule(id: string, data: Partial<Rule>): Promise<Rule> {
  const response = await fetch(`${API_BASE}/rules/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error("Failed to update rule")
  return response.json() // Ожидается Rule объект
}

export async function updateCorrelation(
  id: string,
  data: Partial<Correlation>,
): Promise<void> {
  const response = await fetch(`${API_BASE}/correlations/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!response.ok) throw new Error("Failed to update correlation attribute")
}

export async function fetchTransactions(): Promise<Transaction[]> {
  const response = await fetch(`${API_BASE}/transactions`)
  if (!response.ok) throw new Error("Failed to fetch transactions")
  return response.json()
}

export async function fetchTransactionById(id: string): Promise<Transaction> {
  const response = await fetch(`${API_BASE}/transactions/${id}`)
  if (!response.ok) throw new Error("Failed to fetch transaction")
  return response.json()
}
