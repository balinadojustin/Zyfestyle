export type Row = Record<string, any> & { id: string }
export type TableName = 'profiles' | 'posts' | 'post_reactions' | 'expenses' | 'budgets' | 'savings_goals'
  | 'savings_contributions' | 'logs' | 'events' | 'tasks' | 'memories' | 'notes'
