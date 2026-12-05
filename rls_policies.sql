@'
-- 1. Enable Row-Level Security on all application tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prenatal_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.immunizations ENABLE ROW LEVEL SECURITY;

-- 2. Helper functions (SECURITY DEFINER avoids infinite RLS recursion on profiles)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_my_barangay()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT barangay FROM public.profiles WHERE id = auth.uid();
$$;

-- 3. PROFILES policies
DROP POLICY IF EXISTS "Users can view own profile or admin views all" ON public.profiles;
CREATE POLICY "Users can view own profile or admin views all"
ON public.profiles FOR SELECT
TO authenticated
USING (
  id = auth.uid() OR public.get_my_role() = 'RHU_ADMIN'
);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- 4. PATIENTS policies (Barangay-scoped for BHW, full access for RHU_ADMIN)
DROP POLICY IF EXISTS "Staff can view patients in their barangay" ON public.patients;
CREATE POLICY "Staff can view patients in their barangay"
ON public.patients FOR SELECT
TO authenticated
USING (
  public.get_my_role() = 'RHU_ADMIN'
  OR barangay = public.get_my_barangay()
);

DROP POLICY IF EXISTS "Staff can insert patients in their barangay" ON public.patients;
CREATE POLICY "Staff can insert patients in their barangay"
ON public.patients FOR INSERT
TO authenticated
WITH CHECK (
  public.get_my_role() = 'RHU_ADMIN'
  OR barangay = public.get_my_barangay()
);

DROP POLICY IF EXISTS "Staff can update patients in their barangay" ON public.patients;
CREATE POLICY "Staff can update patients in their barangay"
ON public.patients FOR UPDATE
TO authenticated
USING (
  public.get_my_role() = 'RHU_ADMIN'
  OR barangay = public.get_my_barangay()
)
WITH CHECK (
  public.get_my_role() = 'RHU_ADMIN'
  OR barangay = public.get_my_barangay()
);

DROP POLICY IF EXISTS "Staff can delete patients in their barangay" ON public.patients;
CREATE POLICY "Staff can delete patients in their barangay"
ON public.patients FOR DELETE
TO authenticated
USING (
  public.get_my_role() = 'RHU_ADMIN'
  OR barangay = public.get_my_barangay()
);

-- 5. PRENATAL VISITS policies (Scoped via parent patient's barangay)
DROP POLICY IF EXISTS "Staff can manage prenatal visits for accessible patients" ON public.prenatal_visits;
CREATE POLICY "Staff can manage prenatal visits for accessible patients"
ON public.prenatal_visits FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.patients p
    WHERE p.id = prenatal_visits.patient_id
      AND (public.get_my_role() = 'RHU_ADMIN' OR p.barangay = public.get_my_barangay())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.patients p
    WHERE p.id = prenatal_visits.patient_id
      AND (public.get_my_role() = 'RHU_ADMIN' OR p.barangay = public.get_my_barangay())
  )
);

-- 6. IMMUNIZATIONS policies (Scoped via parent patient's barangay)
DROP POLICY IF EXISTS "Staff can manage immunizations for accessible patients" ON public.immunizations;
CREATE POLICY "Staff can manage immunizations for accessible patients"
ON public.immunizations FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.patients p
    WHERE p.id = immunizations.patient_id
      AND (public.get_my_role() = 'RHU_ADMIN' OR p.barangay = public.get_my_barangay())
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.patients p
    WHERE p.id = immunizations.patient_id
      AND (public.get_my_role() = 'RHU_ADMIN' OR p.barangay = public.get_my_barangay())
  )
);
'@ | Set-Content -Path supabase\rls_policies.sql -Encoding UTF8