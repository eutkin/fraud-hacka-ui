export interface Attribute {
  name: string
  type: "string" | "int" | "float"
  corr: boolean
  group: "О клиенте" | "Об устройстве" | "О получателе" | "Остальное"
  system: boolean
}

export interface Correlation {
  id: string
  name: string
  calculation_function: string
  corr_attribute: string
  time_window_seconds: number // Added time window field
  history_filter: ConditionNode
}

export interface CorrelationFunction {
  id: string
  name: string
}

export interface Rule {
  id: string
  number: number | undefined,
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
  left: string
  operator: ">" | "<" | "=" | "!="
  right: string
}

export type Transaction = {
  id: string
  timestamp: string
  main_rule_id: string
  [key: string]: string | number
}
