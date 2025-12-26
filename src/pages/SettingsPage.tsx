// ============================================
// Settings Page
// ============================================

import { useState } from 'react';
import {
    User,
    Bell,
    Shield,
    Map,
    Palette,
    Database,
    Download,
    Upload,
    Save,
} from 'lucide-react';
import { GlassPanel } from '@/components/ui/GlassPanel';
import { HudButton } from '@/components/ui/HudButton';

const settingsTabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'safety', label: 'Safety Zones', icon: Shield },
    { id: 'map', label: 'Map Settings', icon: Map },
    { id: 'theme', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data & Export', icon: Database },
];

export function SettingsPage() {
    const [activeTab, setActiveTab] = useState('profile');

    return (
        <div className="h-full overflow-hidden p-6 flex gap-6">
            {/* Sidebar Tabs */}
            <div className="w-64">
                <GlassPanel padding="sm">
                    <div className="space-y-1">
                        {settingsTabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors ${isActive
                                            ? 'bg-cyan/20 text-cyan'
                                            : 'text-white/60 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <Icon className="w-5 h-5" />
                                    <span className="text-sm font-medium">{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </GlassPanel>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
                {activeTab === 'profile' && <ProfileSettings />}
                {activeTab === 'notifications' && <NotificationSettings />}
                {activeTab === 'safety' && <SafetySettings />}
                {activeTab === 'map' && <MapSettings />}
                {activeTab === 'theme' && <ThemeSettings />}
                {activeTab === 'data' && <DataSettings />}
            </div>
        </div>
    );
}

function ProfileSettings() {
    return (
        <GlassPanel>
            <h2 className="text-lg font-semibold text-white mb-6">Profile Settings</h2>
            <div className="space-y-4 max-w-md">
                <div>
                    <label className="block text-sm text-white/60 mb-2">Organization Name</label>
                    <input
                        type="text"
                        defaultValue="Aerial Survey Corp"
                        className="w-full px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                    />
                </div>
                <div>
                    <label className="block text-sm text-white/60 mb-2">Email</label>
                    <input
                        type="email"
                        defaultValue="pilot@aerialsurvey.com"
                        className="w-full px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                    />
                </div>
                <div>
                    <label className="block text-sm text-white/60 mb-2">Default Flight Altitude (m)</label>
                    <input
                        type="number"
                        defaultValue="60"
                        className="w-full px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                    />
                </div>
                <HudButton icon={<Save className="w-4 h-4" />}>Save Changes</HudButton>
            </div>
        </GlassPanel>
    );
}

function NotificationSettings() {
    return (
        <GlassPanel>
            <h2 className="text-lg font-semibold text-white mb-6">Notification Preferences</h2>
            <div className="space-y-4 max-w-md">
                <ToggleSetting label="Mission Completed" description="Notify when a mission finishes" defaultChecked />
                <ToggleSetting label="Low Battery Alerts" description="Warn when drone battery is below 20%" defaultChecked />
                <ToggleSetting label="NFZ Warnings" description="Alert when planning near restricted zones" defaultChecked />
                <ToggleSetting label="Fleet Status Changes" description="Notify on drone status updates" />
            </div>
        </GlassPanel>
    );
}

function SafetySettings() {
    return (
        <GlassPanel>
            <h2 className="text-lg font-semibold text-white mb-6">Safety Zone Configuration</h2>
            <div className="space-y-4 max-w-md">
                <div>
                    <label className="block text-sm text-white/60 mb-2">NFZ Buffer Distance (m)</label>
                    <input
                        type="number"
                        defaultValue="100"
                        className="w-full px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                    />
                </div>
                <div>
                    <label className="block text-sm text-white/60 mb-2">Maximum Flight Altitude (m)</label>
                    <input
                        type="number"
                        defaultValue="120"
                        className="w-full px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                    />
                </div>
                <ToggleSetting label="Enforce NFZ Restrictions" description="Block missions that intersect no-fly zones" defaultChecked />
            </div>
        </GlassPanel>
    );
}

function MapSettings() {
    return (
        <GlassPanel>
            <h2 className="text-lg font-semibold text-white mb-6">Map Display Settings</h2>
            <div className="space-y-4 max-w-md">
                <div>
                    <label className="block text-sm text-white/60 mb-2">Default Map Center</label>
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="text"
                            placeholder="Latitude"
                            defaultValue="37.7749"
                            className="px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                        />
                        <input
                            type="text"
                            placeholder="Longitude"
                            defaultValue="-122.4194"
                            className="px-4 py-2 bg-white/5 border border-glass-border rounded-lg text-white focus:outline-none focus:border-cyan/50"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-sm text-white/60 mb-2">Default Zoom Level</label>
                    <input
                        type="range"
                        min="5"
                        max="18"
                        defaultValue="13"
                        className="w-full"
                    />
                </div>
                <ToggleSetting label="Show 3D Terrain" description="Enable terrain elevation on map" defaultChecked />
                <ToggleSetting label="Show NFZ Overlays" description="Display no-fly zones on map" defaultChecked />
            </div>
        </GlassPanel>
    );
}

function ThemeSettings() {
    return (
        <GlassPanel>
            <h2 className="text-lg font-semibold text-white mb-6">Appearance</h2>
            <div className="space-y-4 max-w-md">
                <div>
                    <label className="block text-sm text-white/60 mb-2">Accent Color</label>
                    <div className="flex gap-2">
                        {['#00F0FF', '#FF003C', '#FCEE09', '#00FF88', '#FF00FF'].map((color) => (
                            <button
                                key={color}
                                className="w-10 h-10 rounded-lg border-2 border-transparent hover:border-white/50 transition-colors"
                                style={{ backgroundColor: color }}
                            />
                        ))}
                    </div>
                </div>
                <ToggleSetting label="Scanline Effect" description="Show subtle scanline overlay" defaultChecked />
                <ToggleSetting label="Glow Effects" description="Enable neon glow on UI elements" defaultChecked />
            </div>
        </GlassPanel>
    );
}

function DataSettings() {
    return (
        <GlassPanel>
            <h2 className="text-lg font-semibold text-white mb-6">Data Management</h2>
            <div className="space-y-4 max-w-md">
                <div className="p-4 bg-white/5 rounded-lg border border-glass-border">
                    <p className="text-sm text-white mb-2">Export Mission Data</p>
                    <p className="text-xs text-white/50 mb-3">Download all missions as GeoJSON</p>
                    <HudButton size="sm" icon={<Download className="w-4 h-4" />}>Export</HudButton>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-glass-border">
                    <p className="text-sm text-white mb-2">Import Flight Paths</p>
                    <p className="text-xs text-white/50 mb-3">Upload KML or GeoJSON files</p>
                    <HudButton size="sm" variant="ghost" icon={<Upload className="w-4 h-4" />}>Import</HudButton>
                </div>
            </div>
        </GlassPanel>
    );
}

function ToggleSetting({
    label,
    description,
    defaultChecked = false,
}: {
    label: string;
    description: string;
    defaultChecked?: boolean;
}) {
    const [checked, setChecked] = useState(defaultChecked);

    return (
        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
            <div>
                <p className="text-sm text-white">{label}</p>
                <p className="text-xs text-white/50">{description}</p>
            </div>
            <button
                onClick={() => setChecked(!checked)}
                className={`w-12 h-6 rounded-full transition-colors ${checked ? 'bg-cyan' : 'bg-white/20'}`}
            >
                <div
                    className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-0.5'
                        }`}
                />
            </button>
        </div>
    );
}
