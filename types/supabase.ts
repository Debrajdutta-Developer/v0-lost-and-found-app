export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          name: string
          email: string
          phone: string
          photo_url: string | null
          bio: string | null
          trust_score: number
          created_at: string
          updated_at: string
        }
      }
      lost_items: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          category: string
          image_url: string | null
          latitude: number
          longitude: number
          address: string
          status: string
          created_at: string
          updated_at: string
        }
      }
      found_items: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          category: string
          image_url: string | null
          latitude: number
          longitude: number
          address: string
          status: string
          created_at: string
          updated_at: string
        }
      }
      chats: {
        Row: {
          id: string
          lost_item_id: string | null
          found_item_id: string | null
          initiator_id: string
          responder_id: string
          created_at: string
          updated_at: string
        }
      }
      messages: {
        Row: {
          id: string
          chat_id: string
          sender_id: string
          content: string
          seen: boolean
          created_at: string
        }
      }
      reports: {
        Row: {
          id: string
          reported_user_id: string
          reporter_id: string
          reason: string
          description: string
          created_at: string
        }
      }
      successful_returns: {
        Row: {
          id: string
          lost_item_id: string
          found_item_id: string
          finder_id: string
          owner_id: string
          created_at: string
        }
      }
    }
  }
}
