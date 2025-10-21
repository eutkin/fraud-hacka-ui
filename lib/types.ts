export interface Attribute {
  name: string
  type: "string" | "int" | "float" | "bool"
  corr: boolean
  group: "О клиенте" | "Об устройстве" | "О получателе" | "Остальное"
  system: boolean
}

export interface Correlation {
  id: string
  name: string
  calculationFunction: string
  corrAttribute: string
  timeWindowSeconds: number
  historyFilter: ConditionNode
}

export interface CorrelationFunction {
  id: string
  name: string
}

export interface Rule {
  id: string
  number: number | undefined
  name: string
  priority: number
  recommended_action: "ALLOW" | "DENY" | "REVIEW"
  condition: ConditionNode
}

export type ConditionNode = {
  type: "node"
  id: string
  logic: "AND" | "OR"
  children: (ConditionNode | ConditionLeaf)[]
}

export type ConditionLeaf = {
  type: "leaf"
  id: string
  leftOperand: string // Переименовано из left
  operator: ">" | "<" | "=" | "!=" | "<=" | ">=" // Добавлены <= и >=
  rightOperand: string // Переименовано из right
}

export type Transaction = {
  id: string
  timestamp: string
  main_rule_id: string
  [key: string]: string | number | boolean
}
