'use client';

import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { Save, RefreshCw, CheckCircle, Info } from 'lucide-react';

interface ShopConfig {
  shopName: string;
  shopTagline: string;
  aboutText: string;
  aboutQuote: string;
  aboutAuthor: string;
  contactEmail: string;
  contactPhone: string;
  primaryColor: string;
  copyrightText: string;
  razorpayName: string;
  razorpayDescription: string;
}

const defaultSwarnikaConfig: ShopConfig = {
  shopName: "Swarnika",
  shopTagline: "Fine Gold & Diamond Collections",
  aboutText: "Swarnika was conceived from a sacred quest: to revive the legendary, meticulous craftsmanship of pure Indian bridal and fine jewelry. We believe that an ornament is not a mere item of luxury. It is a living, breathing artifact of family legacy, carrying within it the stories of generations, blessings of elders, and the warmth of unions.",
  aboutQuote: "Gold is the physical inheritance of memories and love. At Swarnika, we do not build for seasons; we forge forever.",
  aboutAuthor: "— Swarnika Atelier",
  contactEmail: "privacy@swarnika.com",
  contactPhone: "+91 99999 88888",
  primaryColor: "#C5A850",
  copyrightText: "© 2026 Swarnika Private Ltd. All Rights Reserved.",
  razorpayName: "Swarnika Jewelry",
  razorpayDescription: "Swarnika Jewelry Order Payment",
};

export default function SettingsPage() {
  const [config, setConfig] = useState<ShopConfig>(defaultSwarnikaConfig);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const docRef = doc(db, 'settings', 'shop_config');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setConfig(docSnap.data() as ShopConfig);
        } else {
          // Create the initial config with defaults if none exists
          await setDoc(docRef, defaultSwarnikaConfig);
        }
      } catch (error) {
        console.error("Error fetching config:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setConfig((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const docRef = doc(db, 'settings', 'shop_config');
      await setDoc(docRef, config);
      setMessage({ type: 'success', text: 'Configuration saved successfully! Changes are live in the app and dashboard.' });
      
      // Auto dismiss success message
      setTimeout(() => setMessage(null), 5000);
    } catch (error: any) {
      console.error("Error saving config:", error);
      setMessage({ type: 'error', text: 'Failed to save configuration: ' + error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = () => {
    if (confirm("Are you sure you want to reset all configurations back to the Swarnika defaults?")) {
      setConfig(defaultSwarnikaConfig);
    }
  };

  if (loading) {
    return (
      <LoadingContainer>
        <Spinner />
        <p>Loading configurations...</p>
      </LoadingContainer>
    );
  }

  return (
    <Container>
      <Header>
        <div>
          <Title>Shop Settings</Title>
          <Subtitle>Customize dynamic assets, colors, and contacts for your brand</Subtitle>
        </div>
      </Header>

      {message && (
        <MessageAlert $type={message.type}>
          {message.type === 'success' ? <CheckCircle size={18} /> : <Info size={18} />}
          <span>{message.text}</span>
        </MessageAlert>
      )}

      <Form onSubmit={handleSave}>
        <SectionGrid>
          {/* Brand Details */}
          <FormSection>
            <SectionTitle>Brand Customization</SectionTitle>
            <FormGroup>
              <Label htmlFor="shopName">Shop Name</Label>
              <Input
                type="text"
                id="shopName"
                name="shopName"
                value={config.shopName}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="shopTagline">Tagline / Subtitle</Label>
              <Input
                type="text"
                id="shopTagline"
                name="shopTagline"
                value={config.shopTagline}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="primaryColor">Theme Branding Color (HEX)</Label>
              <ColorPickerRow>
                <ColorBox $color={config.primaryColor} />
                <ColorInput
                  type="text"
                  id="primaryColor"
                  name="primaryColor"
                  value={config.primaryColor}
                  onChange={handleChange}
                  placeholder="#C5A850"
                  pattern="^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$"
                  required
                />
              </ColorPickerRow>
              <InputHint>Must be a valid hex color code (e.g. #C5A850)</InputHint>
            </FormGroup>

            <FormGroup>
              <Label htmlFor="copyrightText">Copyright Footer Text</Label>
              <Input
                type="text"
                id="copyrightText"
                name="copyrightText"
                value={config.copyrightText}
                onChange={handleChange}
                required
              />
            </FormGroup>
          </FormSection>

          {/* Contact Details */}
          <FormSection>
            <SectionTitle>Contact Details & Support</SectionTitle>
            <FormGroup>
              <Label htmlFor="contactEmail">Customer Support Email</Label>
              <Input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={config.contactEmail}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="contactPhone">Toll Free / Support Phone</Label>
              <Input
                type="text"
                id="contactPhone"
                name="contactPhone"
                value={config.contactPhone}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <SectionTitle style={{ marginTop: '30px' }}>Payment Integration (Razorpay)</SectionTitle>
            <FormGroup>
              <Label htmlFor="razorpayName">Merchant Checkout Title</Label>
              <Input
                type="text"
                id="razorpayName"
                name="razorpayName"
                value={config.razorpayName}
                onChange={handleChange}
                required
              />
            </FormGroup>

            <FormGroup>
              <Label htmlFor="razorpayDescription">Merchant Checkout Subtext</Label>
              <Input
                type="text"
                id="razorpayDescription"
                name="razorpayDescription"
                value={config.razorpayDescription}
                onChange={handleChange}
                required
              />
            </FormGroup>
          </FormSection>
        </SectionGrid>

        {/* Narrative & About Info */}
        <FormSection style={{ marginTop: '24px' }}>
          <SectionTitle>About Narrative & Story</SectionTitle>
          <FormGroup>
            <Label htmlFor="aboutText">Narrative Heritage Story</Label>
            <TextArea
              id="aboutText"
              name="aboutText"
              rows={5}
              value={config.aboutText}
              onChange={handleChange}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="aboutQuote">Signature Quote</Label>
            <TextArea
              id="aboutQuote"
              name="aboutQuote"
              rows={3}
              value={config.aboutQuote}
              onChange={handleChange}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="aboutAuthor">Quote Author Label</Label>
            <Input
              type="text"
              id="aboutAuthor"
              name="aboutAuthor"
              value={config.aboutAuthor}
              onChange={handleChange}
              required
            />
          </FormGroup>
        </FormSection>

        {/* Buttons */}
        <ButtonBar>
          <ResetButton type="button" onClick={handleResetToDefault}>
            <RefreshCw size={18} />
            Reset to Default
          </ResetButton>
          <SaveButton type="submit" disabled={saving}>
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Configurations'}
          </SaveButton>
        </ButtonBar>
      </Form>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 1000px;
  margin: 0 auto;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 30px;
`;

const Title = styled.h1`
  font-size: 28px;
  color: ${({ theme }) => theme.colors.text};
  margin-bottom: 8px;
  font-weight: 600;
  letter-spacing: -0.5px;
`;

const Subtitle = styled.p`
  color: ${({ theme }) => theme.colors.textMuted};
  font-size: 15px;
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  color: ${({ theme }) => theme.colors.textMuted};
  gap: 16px;
`;

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid ${({ theme }) => theme.colors.border};
  border-top-color: ${({ theme }) => theme.colors.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;

const MessageAlert = styled.div<{ $type: 'success' | 'error' }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  margin-bottom: 24px;
  font-size: 14px;
  font-weight: 500;
  
  background-color: ${({ $type }) => $type === 'success' ? 'rgba(74, 222, 128, 0.1)' : 'rgba(239, 68, 68, 0.1)'};
  border: 1px solid ${({ $type }) => $type === 'success' ? 'rgba(74, 222, 128, 0.3)' : 'rgba(239, 68, 68, 0.3)'};
  color: ${({ $type, theme }) => $type === 'success' ? theme.colors.success : theme.colors.danger};
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const SectionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
  gap: 24px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const FormSection = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  padding: 24px;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;

const SectionTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 1px dashed ${({ theme }) => theme.colors.border};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ theme }) => theme.colors.inputBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 14px;
  transition: all ${({ theme }) => theme.transitions.fast};
  outline: none;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.15);
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ theme }) => theme.colors.inputBg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text};
  font-size: 14px;
  transition: all ${({ theme }) => theme.transitions.fast};
  outline: none;
  font-family: inherit;
  resize: vertical;

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 2px rgba(212, 175, 55, 0.15);
  }
`;

const ColorPickerRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const ColorBox = styled.div<{ $color: string }>`
  width: 46px;
  height: 46px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background-color: ${({ $color }) => $color || '#C5A850'};
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
  transition: background-color 0.2s ease;
`;

const ColorInput = styled(Input)`
  flex: 1;
`;

const InputHint = styled.span`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ButtonBar = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 12px;
`;

const ButtonBase = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 28px;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all ${({ theme }) => theme.transitions.fast};
`;

const ResetButton = styled(ButtonBase)`
  background-color: transparent;
  border: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.textMuted};

  &:hover {
    background-color: rgba(239, 68, 68, 0.05);
    color: ${({ theme }) => theme.colors.danger};
    border-color: rgba(239, 68, 68, 0.2);
  }
`;

const SaveButton = styled(ButtonBase)`
  background: linear-gradient(135deg, ${({ theme }) => theme.colors.primaryDark}, ${({ theme }) => theme.colors.primary});
  border: none;
  color: ${({ theme }) => theme.colors.secondary};
  box-shadow: ${({ theme }) => theme.shadows.glow};

  &:hover {
    transform: translateY(-2px);
    opacity: 0.95;
    box-shadow: 0 4px 12px rgba(212, 175, 55, 0.4);
  }

  &:disabled {
    opacity: 0.6;
    transform: none;
    cursor: not-allowed;
    box-shadow: none;
  }
`;
