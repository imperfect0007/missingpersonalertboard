-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'general' CHECK (role IN ('family', 'ngo', 'police', 'general')),
  phone_number TEXT,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create missing_persons table
CREATE TABLE IF NOT EXISTS missing_persons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age > 0),
  gender TEXT CHECK (gender IN ('male', 'female', 'other')) NOT NULL,
  description TEXT NOT NULL,
  last_seen_location TEXT NOT NULL,
  last_seen_lat DECIMAL(10, 8) NOT NULL,
  last_seen_lng DECIMAL(11, 8) NOT NULL,
  last_seen_date DATE NOT NULL,
  photo_url TEXT,
  reported_by UUID REFERENCES profiles(id) NOT NULL,
  status TEXT CHECK (status IN ('missing', 'found', 'closed')) NOT NULL DEFAULT 'missing',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sightings table
CREATE TABLE IF NOT EXISTS sightings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  missing_person_id UUID REFERENCES missing_persons(id) ON DELETE CASCADE NOT NULL,
  reported_by UUID REFERENCES profiles(id) NOT NULL,
  location TEXT NOT NULL,
  lat DECIMAL(10, 8) NOT NULL,
  lng DECIMAL(11, 8) NOT NULL,
  description TEXT NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create alerts table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  missing_person_id UUID REFERENCES missing_persons(id) ON DELETE CASCADE NOT NULL,
  distance_km DECIMAL(5, 2) NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_missing_persons_location ON missing_persons(last_seen_lat, last_seen_lng);
CREATE INDEX IF NOT EXISTS idx_missing_persons_status ON missing_persons(status);
CREATE INDEX IF NOT EXISTS idx_missing_persons_date ON missing_persons(last_seen_date DESC);
CREATE INDEX IF NOT EXISTS idx_sightings_missing_person ON sightings(missing_person_id);
CREATE INDEX IF NOT EXISTS idx_sightings_location ON sightings(lat, lng);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_alerts_missing_person ON alerts(missing_person_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE missing_persons ENABLE ROW LEVEL SECURITY;
ALTER TABLE sightings ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for missing_persons
CREATE POLICY "Anyone can view missing persons" ON missing_persons
  FOR SELECT USING (true);

CREATE POLICY "Only family/ngo/police can insert missing persons" ON missing_persons
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() 
      AND role IN ('family', 'ngo', 'police')
    )
  );

CREATE POLICY "Only reporter can update missing persons" ON missing_persons
  FOR UPDATE USING (reported_by = auth.uid());

-- RLS Policies for sightings
CREATE POLICY "Anyone can view sightings" ON sightings
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert sightings" ON sightings
  FOR INSERT WITH CHECK (auth.uid() = reported_by);

CREATE POLICY "Only reporter can update sightings" ON sightings
  FOR UPDATE USING (reported_by = auth.uid());

-- RLS Policies for alerts
CREATE POLICY "Users can view own alerts" ON alerts
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "System can insert alerts" ON alerts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can update own alerts" ON alerts
  FOR UPDATE USING (user_id = auth.uid());

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, phone_number)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'role', 'general'),
    new.raw_user_meta_data->>'phone_number'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- Function to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at columns
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

CREATE TRIGGER update_missing_persons_updated_at BEFORE UPDATE ON missing_persons
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Storage bucket for missing persons photos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('missing-persons', 'missing-persons', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Anyone can view missing person photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'missing-persons');

CREATE POLICY "Authenticated users can upload missing person photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'missing-persons' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update own uploaded photos" ON storage.objects
  FOR UPDATE USING (bucket_id = 'missing-persons' AND auth.uid()::text = owner);

CREATE POLICY "Users can delete own uploaded photos" ON storage.objects
  FOR DELETE USING (bucket_id = 'missing-persons' AND auth.uid()::text = owner);
