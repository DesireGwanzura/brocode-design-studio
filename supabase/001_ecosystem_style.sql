-- BroCode Intellect — ecosystem-core: Global Ecosystem Style Config
-- Stores ONE active ecosystem style; every app applies it with its own locked palette.
CREATE TABLE IF NOT EXISTS public.ecosystem_active_style (
  id            TEXT PRIMARY KEY DEFAULT 'global',
  preset_name   TEXT NOT NULL DEFAULT 'Original Matte Velvet',
  surface       TEXT NOT NULL DEFAULT 'velvet',
  icon_pack     TEXT NOT NULL DEFAULT '3d-outline',
  element_skin  TEXT NOT NULL DEFAULT 'matte-float',
  motion        TEXT NOT NULL DEFAULT 'spring',
  idle_motion   BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ecosystem_active_style ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read global style" ON public.ecosystem_active_style;
CREATE POLICY "Public read global style"
  ON public.ecosystem_active_style FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admin update global style" ON public.ecosystem_active_style;
CREATE POLICY "Admin update global style"
  ON public.ecosystem_active_style FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.touch_ecosystem_style_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_ecosystem_style_updated_at ON public.ecosystem_active_style;
CREATE TRIGGER trg_ecosystem_style_updated_at
  BEFORE UPDATE ON public.ecosystem_active_style
  FOR EACH ROW EXECUTE FUNCTION public.touch_ecosystem_style_updated_at();

INSERT INTO public.ecosystem_active_style (id, preset_name, surface, icon_pack, element_skin, motion, idle_motion)
VALUES ('global', 'Original Matte Velvet', 'velvet', '3d-outline', 'matte-float', 'spring', FALSE)
ON CONFLICT (id) DO NOTHING;
