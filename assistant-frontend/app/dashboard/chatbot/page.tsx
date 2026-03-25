'use client'

import { useState, useRef, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Spinner } from '@/components/ui/spinner'
import { MessageCircle, Send, Bot, User, Sparkles } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const predefinedResponses: Record<string, string> = {
  'здраво': 'Здраво! Како можам да ви помогнам денес? Можете да ме прашате за јавни услуги, потребни документи или процедури.',
  'помош': 'Секако! Јас сум тука да ви помогнам. Можете да ме прашате за:\n\n• Потребни документи за различни процедури\n• Информации за јавни сервиси\n• Начин на поднесување барања\n• Рокови и такси\n\nШто ве интересира?',
  'документи': 'За повеќето административни процедури ви се потребни основни документи како:\n\n• Лична карта (валидна)\n• Извод од матична книга\n• Доказ за платена такса\n\nЗа специфична процедура, ве молам кажете ми кој животен настан ве интересира.',
  'раѓање': 'За пријава на раѓање на дете ви се потребни:\n\n1. Лични карти на двајцата родители\n2. Извод од матична книга на родени (за родителите)\n3. Извод од матична книга на венчани (доколку сте во брак)\n4. Потврда од болница за раѓање\n\nПроцедурата се завршува во матичната служба на општината каде е родено детето.',
  'брак': 'За склучување брак ви се потребни:\n\n1. Извод од матична книга на родени (за двајцата партнери)\n2. Уверение за слободна брачна состојба\n3. Лични карти\n4. Доказ за платена такса\n\nТермин за венчавка се закажува во матичната служба.',
  'пасош': 'За вадење на пасош ви се потребни:\n\n1. Валидна лична карта\n2. Барање за издавање на пасош\n3. Доказ за платена такса\n4. Фотографија (се прави на лице место)\n\nПроцедурата се завршува во МВР - Сектор за документи.',
  'такси': 'Таксите варираат во зависност од услугата. Генерално:\n\n• Извод од матична книга: 50-100 ден.\n• Уверенија: 100-200 ден.\n• Пасош: 1500-3000 ден.\n\nЗа точни износи, ве молам проверете на официјалните страници на институциите.',
  'контакт': 'Можете да контактирате со државните институции на следниве начини:\n\n• еУслуги портал: uslugi.gov.mk\n• Телефон за граѓани: 15 123\n• Е-пошта: info@uslugi.gov.mk\n\nИли посетете ја најблиската подрачна единица.',
}

const getResponse = (message: string): string => {
  const lowerMessage = message.toLowerCase()
  
  for (const [key, response] of Object.entries(predefinedResponses)) {
    if (lowerMessage.includes(key)) {
      return response
    }
  }
  
  return 'Благодарам за вашето прашање! За жал, немам специфичен одговор за ова, но можам да ви помогнам со информации за:\n\n• Раѓање на дете\n• Склучување брак\n• Вадење пасош\n• Потребни документи\n• Такси и рокови\n• Контакт информации\n\nМоже ли да ви помогнам со нешто од ова?'
}

const quickActions = [
  { label: 'Потребни документи', message: 'Кои документи ми се потребни?' },
  { label: 'Раѓање на дете', message: 'Како да пријавам раѓање на дете?' },
  { label: 'Склучување брак', message: 'Што ми е потребно за брак?' },
  { label: 'Контакт информации', message: 'Како да контактирам?' },
]

export default function ChatbotPage() {
  const { user } = useAuth()
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Здраво ${user?.name?.split(' ')[0] || 'корисниче'}! Јас сум вашиот AI асистент за јавни услуги. Како можам да ви помогнам денес?\n\nМожете да ме прашате за потребни документи, процедури или информации за различни животни настани.`,
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async (messageText?: string) => {
    const text = messageText || input
    if (!text.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    // Simulate AI thinking
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000))

    const response = getResponse(text)
    
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
    }

    setIsTyping(false)
    setMessages((prev) => [...prev, assistantMessage])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] lg:h-[calc(100vh-6rem)] pb-20 lg:pb-0">
      <Card className="bg-card border-border h-full flex flex-col">
        <CardHeader className="border-b border-border shrink-0">
          <CardTitle className="text-lg text-card-foreground flex items-center gap-2">
            <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center">
              <MessageCircle className="size-4 text-primary" />
            </div>
            AI Асистент
          </CardTitle>
          <CardDescription>
            Поставете прашања за јавни услуги и добијте инстант одговори
          </CardDescription>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          {/* Messages */}
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Bot className="size-4 text-primary" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'bg-muted text-foreground rounded-bl-md'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        message.role === 'user'
                          ? 'text-primary-foreground/70'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {message.timestamp.toLocaleTimeString('mk-MK', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {message.role === 'user' && (
                    <div className="size-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                      <User className="size-4 text-secondary-foreground" />
                    </div>
                  )}
                </div>
              ))}
              
              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <div className="size-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="size-4 text-primary" />
                  </div>
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Spinner className="size-4" />
                      <span className="text-sm text-muted-foreground">Пишува...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Quick Actions */}
          <div className="px-4 py-2 border-t border-border bg-muted/30">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Sparkles className="size-4 text-muted-foreground shrink-0" />
              {quickActions.map((action) => (
                <Button
                  key={action.label}
                  variant="outline"
                  size="sm"
                  className="shrink-0 text-xs"
                  onClick={() => handleSend(action.message)}
                  disabled={isTyping}
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Напишете порака..."
                disabled={isTyping}
                className="flex-1"
              />
              <Button onClick={() => handleSend()} disabled={!input.trim() || isTyping}>
                {isTyping ? (
                  <Spinner className="size-4" />
                ) : (
                  <Send className="size-4" />
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
