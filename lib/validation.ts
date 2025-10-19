import type { ConditionNode } from "./types"

export function validateRuleName(name: string): string | null {
  if (!name || name.trim().length < 4) {
    return "Имя должно содержать минимум 4 символа"
  }

  if (name !== name.trim()) {
    return "Имя не может содержать пробелы в начале или конце"
  }

  const nameRegex = /^[a-zA-Zа-яА-ЯёЁ]/
  if (!nameRegex.test(name)) {
    return "Имя должно начинаться с буквы (английской или русской)"
  }

  return null
}

export function validatePriority(priority: number | string): string | null {
  const num = typeof priority === "string" ? Number.parseInt(priority) : priority

  if (Number.isNaN(num)) {
    return "Приоритет должен быть числом"
  }

  if (num <= 0) {
    return "Приоритет должен быть больше 0"
  }

  return null
}

export function validateAction(action: string): string | null {
  const validActions = ["ALLOW", "DENY", "REVIEW"]
  if (!validActions.includes(action)) {
    return "Рекомендуемое действие должно быть ALLOW, DENY или REVIEW"
  }
  return null
}

export function validateCondition(condition: ConditionNode): string | null {
  const hasLeaf = (node: ConditionNode): boolean => {
    if (node.type === "leaf") {
      return node.left !== "" && node.operator !== "" && node.right !== ""
    }

    if (node.type === "node" && node.children) {
      return node.children.some((child) => hasLeaf(child))
    }

    return false
  }

  if (!hasLeaf(condition)) {
    return "Условие должно содержать хотя бы одно заполненное условие"
  }

  return null
}

export function validateTimeWindow(timeWindow: number | string): string | null {
  const num = typeof timeWindow === "string" ? Number.parseInt(timeWindow) : timeWindow

  if (Number.isNaN(num)) {
    return "Временное окно должно быть числом"
  }

  if (num <= 0) {
    return "Временное окно должно быть больше 0"
  }

  return null
}

export function validateCorrelationName(name: string): string | null {
  return validateRuleName(name)
}
