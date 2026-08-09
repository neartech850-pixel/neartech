import React from 'react';
import {
  Users, Lightbulb, Handshake, GraduationCap, Plus, Utensils,
  Store, Code, Globe, Smartphone, Network, Palette, Headphones,
  FileText, UserCheck, BookOpen, CreditCard, Award, LayoutDashboard,
  BarChart3, MessageSquare, ClipboardList, CheckCircle2, Headset,
  ShieldCheck, Maximize2, Clock, MapPin, Mail, Phone, ExternalLink,
  ChevronRight, Sparkles, Check, School, Building2, Landmark, Star,
  Laptop, HelpCircle, Layers, ArrowUpRight
} from 'lucide-react';

const iconMap = {
  'users': Users,
  'lightbulb': Lightbulb,
  'handshake': Handshake,
  'graduation-cap': GraduationCap,
  'cross': Plus,
  'utensils': Utensils,
  'store': Store,
  'code': Code,
  'globe': Globe,
  'smartphone': Smartphone,
  'network': Network,
  'palette': Palette,
  'headphones': Headphones,
  'file-text': FileText,
  'user-check': UserCheck,
  'book-open': BookOpen,
  'credit-card': CreditCard,
  'award': Award,
  'layout-dashboard': LayoutDashboard,
  'bar-chart-3': BarChart3,
  'message-square': MessageSquare,
  'clipboard-list': ClipboardList,
  'check-circle-2': CheckCircle2,
  'headset': Headset,
  'shield-check': ShieldCheck,
  'maximize-2': Maximize2,
  'clock': Clock,
  'map-pin': MapPin,
  'mail': Mail,
  'phone': Phone,
  'external-link': ExternalLink,
  'chevron-right': ChevronRight,
  'sparkles': Sparkles,
  'check': Check,
  'school': School,
  'university': Landmark,
  'tech': Building2,
  'star': Star,
  'laptop': Laptop,
  'layers': Layers,
  'arrow-up-right': ArrowUpRight
};

export default function DynamicIcon({ name, size = 20, className = '', color }) {
  const IconComponent = iconMap[name] || HelpCircle;
  return <IconComponent size={size} className={className} color={color} />;
}
