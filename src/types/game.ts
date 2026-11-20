
export type Category =
  | 'Strategy'
  | 'Family'
  | 'Party'
  | 'Co-op'
  | 'Abstract'

export type Lending =
  | { status: 'available' }
  | {
      status: 'lent'
      to: string
      since: string
    }

export interface Game {
  id: string
  title: string
  players: {
    min: number
    max: number
  }
  durationMinutes: number
  category: Category
  rating: 1 | 2 | 3 | 4 | 5
  lending: Lending
  createdAt: string
}

export type CreateGame = Omit<Game, 'id' | 'createdAt'>
