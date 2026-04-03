-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'name', NULL),
    new.email
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function to update trust score
CREATE OR REPLACE FUNCTION public.update_trust_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Increase trust score for finder on successful return
  UPDATE public.profiles 
  SET trust_score = LEAST(trust_score + 5, 100)
  WHERE id = NEW.finder_id;
  
  -- Increase trust score for owner (they confirmed the return)
  UPDATE public.profiles 
  SET trust_score = LEAST(trust_score + 2, 100)
  WHERE id = NEW.owner_id;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_successful_return ON public.successful_returns;

CREATE TRIGGER on_successful_return
  AFTER INSERT ON public.successful_returns
  FOR EACH ROW
  EXECUTE FUNCTION public.update_trust_score();

-- Function to decrease trust score on reports
CREATE OR REPLACE FUNCTION public.handle_report_resolved()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
    UPDATE public.profiles 
    SET trust_score = GREATEST(trust_score - 10, 0)
    WHERE id = NEW.reported_user_id;
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_report_resolved ON public.reports;

CREATE TRIGGER on_report_resolved
  AFTER UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_report_resolved();
