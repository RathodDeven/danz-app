import type { DanzTransactionResponse, UpdateStreakResponse, WalletResponse } from '../../types/api'
import { apiWithAuth } from './config'

export const walletAPI = {
  getWallet: async (): Promise<WalletResponse> => {
    return apiWithAuth<WalletResponse>('GET', '/api/wallets')
  },

  updateStreak: async (): Promise<UpdateStreakResponse> => {
    return apiWithAuth<UpdateStreakResponse>('POST', '/api/wallets/streak')
  },

  addTransaction: async (data: {
    amount: number
    type: 'earned' | 'spent' | 'bonus'
    description: string
  }): Promise<DanzTransactionResponse> => {
    return apiWithAuth<DanzTransactionResponse>('POST', '/api/wallets/transactions', data)
  },

  getTransactions: async (): Promise<DanzTransactionResponse> => {
    return apiWithAuth<DanzTransactionResponse>('GET', '/api/wallets/transactions')
  },
}
