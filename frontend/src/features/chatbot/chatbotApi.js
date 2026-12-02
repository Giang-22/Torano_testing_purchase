import { api } from '../../services/api'

export const chatbotApi = {
  sendMessage: (message, history) => api.post('/chatbot/message', { message, history }),
}
