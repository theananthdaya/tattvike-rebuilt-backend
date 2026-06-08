import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { StudentLayout } from '@/components/layout/RoleBasedLayouts';
import { useAuth } from '@/hooks/useAuth';
import { updateProfile } from '@/services/profileService';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/** Represents a browser SpeechSynthesis voice for the dropdown. */
interface VoiceOption {
  name: string;
  lang: string;
  localService: boolean;
}

/**
 * Student Profile Page
 * Allows students to view profile info and configure preferences (e.g., TTS voice).
 */
const ProfilePage: React.FC = () => {
  const { user, profile, refetchProfile } = useAuth();
  const navigate = useNavigate();

  const [availableVoices, setAvailableVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Load available browser voices (filtered to English)
  useEffect(() => {
    const loadVoices = () => {
      if (!('speechSynthesis' in window)) return;
      const voices = window.speechSynthesis.getVoices();
      const englishVoices: VoiceOption[] = voices
        .filter(v => v.lang.startsWith('en'))
        .map(v => ({ name: v.name, lang: v.lang, localService: v.localService }));
      setAvailableVoices(englishVoices);
    };

    loadVoices();
    // Chrome loads voices async
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Set initial selected voice from profile
  useEffect(() => {
    if (profile?.voice_name) {
      setSelectedVoice(profile.voice_name);
    }
  }, [profile?.voice_name]);

  // Preview the selected voice
  const previewVoice = useCallback(() => {
    if (!('speechSynthesis' in window) || !selectedVoice) return;
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance('Hello! This is how I will sound when reading to you.');
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    const voice = synth.getVoices().find(v => v.name === selectedVoice);
    if (voice) utterance.voice = voice;

    synth.speak(utterance);
  }, [selectedVoice]);

  // Save voice preference
  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      await updateProfile(user.id, { voice_name: selectedVoice || null });
      await refetchProfile();
      setSaveMessage('Voice preference saved!');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving voice preference:', error);
      setSaveMessage('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const hasChanged = (profile?.voice_name || '') !== selectedVoice;

  return (
    <StudentLayout>
      <div className="mx-auto max-w-2xl px-4 py-6">
        {/* Back button */}
        <Button
          variant="ghost"
          size="sm"
          className="mb-4"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>

        <h1 className="text-2xl font-bold mb-6">My Profile</h1>

        {/* Profile Info Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Profile Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">
                {profile?.first_name} {profile?.last_name}
              </span>
            </div>
            {profile?.grade && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Grade</span>
                <span className="font-medium">Grade {profile.grade}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Username</span>
              <span className="font-medium">{profile?.username || '—'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Voice Preference Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Voice Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Choose the voice used when reading text aloud in the conversational assistant.
            </p>

            {availableVoices.length === 0 ? (
              <p className="text-sm text-amber-600">
                No voices available. Speech synthesis may not be supported in this browser.
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Voice</label>
                  <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a voice (default: first English)" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {availableVoices.map((voice) => (
                        <SelectItem key={voice.name} value={voice.name}>
                          {voice.name} ({voice.lang})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={previewVoice}
                    disabled={!selectedVoice}
                  >
                    <Volume2 className="h-4 w-4 mr-1" />
                    Preview
                  </Button>

                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={saving || !hasChanged}
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </Button>

                  {saveMessage && (
                    <span className={`text-sm ${saveMessage.includes('Failed') ? 'text-red-600' : 'text-green-600'}`}>
                      {saveMessage}
                    </span>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
};

export default ProfilePage;
