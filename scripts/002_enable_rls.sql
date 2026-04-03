-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lost_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.found_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.successful_returns ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_all" ON public.profiles 
  FOR SELECT USING (true);

CREATE POLICY "profiles_insert_own" ON public.profiles 
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles 
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_delete_own" ON public.profiles 
  FOR DELETE USING (auth.uid() = id);

-- Lost items policies
CREATE POLICY "lost_items_select_all" ON public.lost_items 
  FOR SELECT USING (true);

CREATE POLICY "lost_items_insert_own" ON public.lost_items 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "lost_items_update_own" ON public.lost_items 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "lost_items_delete_own" ON public.lost_items 
  FOR DELETE USING (auth.uid() = user_id);

-- Found items policies
CREATE POLICY "found_items_select_all" ON public.found_items 
  FOR SELECT USING (true);

CREATE POLICY "found_items_insert_own" ON public.found_items 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "found_items_update_own" ON public.found_items 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "found_items_delete_own" ON public.found_items 
  FOR DELETE USING (auth.uid() = user_id);

-- Chats policies (participants only)
CREATE POLICY "chats_select_participant" ON public.chats 
  FOR SELECT USING (auth.uid() = participant_1 OR auth.uid() = participant_2);

CREATE POLICY "chats_insert_participant" ON public.chats 
  FOR INSERT WITH CHECK (auth.uid() = participant_1 OR auth.uid() = participant_2);

CREATE POLICY "chats_update_participant" ON public.chats 
  FOR UPDATE USING (auth.uid() = participant_1 OR auth.uid() = participant_2);

-- Messages policies (chat participants only)
CREATE POLICY "messages_select_participant" ON public.messages 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chats 
      WHERE chats.id = messages.chat_id 
      AND (chats.participant_1 = auth.uid() OR chats.participant_2 = auth.uid())
    )
  );

CREATE POLICY "messages_insert_sender" ON public.messages 
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.chats 
      WHERE chats.id = messages.chat_id 
      AND (chats.participant_1 = auth.uid() OR chats.participant_2 = auth.uid())
    )
  );

CREATE POLICY "messages_update_sender" ON public.messages 
  FOR UPDATE USING (auth.uid() = sender_id);

-- Reports policies
CREATE POLICY "reports_select_own" ON public.reports 
  FOR SELECT USING (auth.uid() = reporter_id);

CREATE POLICY "reports_insert_own" ON public.reports 
  FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Successful returns policies
CREATE POLICY "successful_returns_select_involved" ON public.successful_returns 
  FOR SELECT USING (auth.uid() = finder_id OR auth.uid() = owner_id);

CREATE POLICY "successful_returns_insert_involved" ON public.successful_returns 
  FOR INSERT WITH CHECK (auth.uid() = finder_id OR auth.uid() = owner_id);
