import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  AlertCircle, 
  Camera, 
  CameraOff, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Clock,
  BellRing,
  History,
  Plus,
  Trash2,
  Shield,
  Activity,
  Users
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { apiService } from "@/services/apiService";
import { toast } from "@/components/ui/use-toast";

interface EmergencyContact {
  name: string;
  email: string;
  phone: string;
  relationship: string;
  added_date: string;
}

interface UserEmergencyInfo {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  last_updated: string;
}

interface AlertHistoryEntry {
  user_id: string;
  event: string;
  location: string;
  timestamp: string;
  video_path?: string;
}

const Emergency = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<UserEmergencyInfo | null>(null);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [alertHistory, setAlertHistory] = useState<AlertHistoryEntry[]>([]);
  const [newContactForm, setNewContactForm] = useState({
    name: "", email: "", phone: "", relationship: ""
  });
  const [userInfoForm, setUserInfoForm] = useState({
    name: "", email: "", phone: "", address: ""
  });
  const [location, setLocation] = useState("Unknown Location");
  
  // Camera and fall detection states
  const [cameraActive, setCameraActive] = useState(false);
  const [fallDetected, setFallDetected] = useState(false);
  const [monitoringStatus, setMonitoringStatus] = useState("Stopped");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (user) {
      loadEmergencyData();
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          setLocation(`Lat: ${position.coords.latitude}, Lon: ${position.coords.longitude}`);
        }, (error) => {
          console.error("Error getting location:", error);
          toast({
            title: "Location Error",
            description: "Could not get your current location. Using 'Unknown Location'.",
            variant: "destructive",
          });
        });
      }
    }
  }, [user]);

  const loadEmergencyData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [infoResponse, contactsResponse, historyResponse] = await Promise.all([
        apiService.getUserEmergencyInfo(user.uid),
        apiService.getEmergencyContacts(user.uid),
        apiService.getEmergencyHistory(user.uid),
      ]);
      setUserInfo(infoResponse);
      setContacts(contactsResponse.contacts || []);
      setAlertHistory(historyResponse || []);
      setUserInfoForm({
        name: infoResponse?.name || user.displayName || "",
        email: infoResponse?.email || user.email || "",
        phone: infoResponse?.phone || "",
        address: infoResponse?.address || "",
      });
    } catch (error) {
      console.error("Error loading emergency data:", error);
      toast({
        title: "Error",
        description: "Failed to load emergency data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      setMonitoringStatus("Active");
      startFallDetection();
      toast({
        title: "Camera Started",
        description: "Fall detection monitoring is now active.",
      });
    } catch (error) {
      console.error("Error starting camera:", error);
      toast({
        title: "Camera Error",
        description: "Could not access camera. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    setCameraActive(false);
    setMonitoringStatus("Stopped");
    setFallDetected(false);
    toast({
      title: "Camera Stopped",
      description: "Fall detection monitoring has been stopped.",
    });
  };

  const startFallDetection = () => {
    // Continuous fall detection using AI analysis
    detectionIntervalRef.current = setInterval(async () => {
      if (videoRef.current && cameraActive && user) {
        try {
          // Capture video frame for analysis
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (ctx && videoRef.current) {
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            ctx.drawImage(videoRef.current, 0, 0);
            
            // Convert canvas to base64 for sending to backend
            const imageData = canvas.toDataURL('image/jpeg', 0.8);
            
            // Send frame to backend for AI analysis
            const response = await apiService.continuousFallDetection(
              user.uid, 
              location, 
              imageData
            );
            
            if (response.fall_detected && !fallDetected) {
              setFallDetected(true);
              toast({
                title: "🚨 FALL DETECTED! 🚨",
                description: "Emergency alert has been automatically sent to your contacts!",
                variant: "destructive",
              });
              
              // Reload data to show new alert in history
              loadEmergencyData();
            }
          }
        } catch (error) {
          console.error("Error in fall detection:", error);
        }
      }
    }, 2000); // Check every 2 seconds
  };

  const triggerEmergencyAlert = async (eventType: string) => {
    if (!user) return;
    
    try {
      const response = await apiService.triggerEmergency(user.uid, location, eventType);
      toast({
        title: "🚨 EMERGENCY ALERT SENT! 🚨",
        description: `Fall detected! Alerts sent to ${response.contacts_notified || 0} contacts via Telegram and Gmail.`,
        variant: "destructive",
      });
      
      // Reload data to show new alert in history
      loadEmergencyData();
    } catch (error) {
      console.error("Error triggering emergency:", error);
      toast({
        title: "Alert Error",
        description: "Failed to send emergency alert. Please check your contacts.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateUserInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await apiService.updateUserEmergencyInfo(user.uid, userInfoForm);
      toast({
        title: "Success",
        description: "User information updated.",
      });
      loadEmergencyData();
    } catch (error) {
      console.error("Error updating user info:", error);
      toast({
        title: "Error",
        description: "Failed to update user information.",
        variant: "destructive",
      });
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    try {
      await apiService.addEmergencyContact(user.uid, newContactForm);
      toast({
        title: "Success",
        description: "Emergency contact added.",
      });
      setNewContactForm({ name: "", email: "", phone: "", relationship: "" });
      loadEmergencyData();
    } catch (error) {
      console.error("Error adding contact:", error);
      toast({
        title: "Error",
        description: "Failed to add emergency contact.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteContact = async (index: number) => {
    if (!user || !confirm("Are you sure you want to delete this contact?")) return;
    try {
      await apiService.deleteEmergencyContact(user.uid, index);
      toast({
        title: "Success",
        description: "Emergency contact deleted.",
      });
      loadEmergencyData();
    } catch (error) {
      console.error("Error deleting contact:", error);
      toast({
        title: "Error",
        description: "Failed to delete emergency contact.",
        variant: "destructive",
      });
    }
  };

  const handleTestAlert = async () => {
    if (!user || !confirm("Are you sure you want to send a test emergency alert?")) return;
    try {
      const response = await apiService.testEmergencyAlert(user.uid, location);
      toast({
        title: "Test Alert Sent",
        description: `Status: ${response.status}. Check your email/Telegram.`,
        variant: response.status === "alert_triggered" ? "default" : "destructive",
      });
      loadEmergencyData();
    } catch (error) {
      console.error("Error sending test alert:", error);
      toast({
        title: "Error",
        description: "Failed to send test alert.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Please log in to access emergency features.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-lg text-muted-foreground">Loading emergency data...</p>
        </div>
      </div>
    );
  }

  return (
    <section className="py-12 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            AI Fall Detection{" "}
            <span className="neon-glow bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Emergency System
            </span>
          </h1>
          <p className="text-xl text-muted-foreground">
            Automatic fall detection with instant alerts via Telegram & Gmail
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Camera Controls & Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1"
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-6 h-6 text-primary" /> Camera Monitoring
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className={`w-4 h-4 rounded-full mx-auto mb-2 ${
                    cameraActive ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                  <p className="text-sm font-medium">
                    Status: {monitoringStatus}
                  </p>
                  {fallDetected && (
                    <Badge variant="destructive" className="mt-2">
                      🚨 Fall Detected!
                    </Badge>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Button 
                    className="w-full flex items-center gap-2"
                    onClick={cameraActive ? stopCamera : startCamera}
                    variant={cameraActive ? "destructive" : "default"}
                  >
                    {cameraActive ? (
                      <>
                        <CameraOff className="w-5 h-5" />
                        Stop Monitoring
                      </>
                    ) : (
                      <>
                        <Camera className="w-5 h-5" />
                        Start Monitoring
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    className="w-full flex items-center gap-2"
                    variant="outline"
                    onClick={handleTestAlert}
                  >
                    <BellRing className="w-5 h-5" />
                    Test Alert System
                  </Button>
                </div>
                
                <div className="text-xs text-muted-foreground">
                  <p><strong>Location:</strong> {location}</p>
                  <p><strong>AI Detection:</strong> {cameraActive ? 'Active' : 'Inactive'}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Camera Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-6 h-6 text-primary" /> Live Camera Feed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-64 bg-black rounded-lg object-cover"
                  />
                  {!cameraActive && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                      <div className="text-center text-white">
                        <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Camera not active</p>
                        <p className="text-xs opacity-75">Start monitoring to enable fall detection</p>
                      </div>
                    </div>
                  )}
                  {fallDetected && (
                    <div className="absolute top-2 right-2">
                      <Badge variant="destructive" className="animate-pulse">
                        🚨 FALL DETECTED
                      </Badge>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 text-sm text-muted-foreground">
                  <p><strong>AI Fall Detection:</strong> Continuously monitors for falls</p>
                  <p><strong>Automatic Alerts:</strong> Sends Telegram & Gmail notifications</p>
                  <p><strong>Real-time Analysis:</strong> AI-powered motion detection</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* User Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-6 h-6 text-primary" /> Your Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateUserInfo} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      placeholder="Your Name"
                      value={userInfoForm.name}
                      onChange={(e) => setUserInfoForm({ ...userInfoForm, name: e.target.value })}
                      required
                    />
                    <Input
                      type="email"
                      placeholder="Your Email"
                      value={userInfoForm.email}
                      onChange={(e) => setUserInfoForm({ ...userInfoForm, email: e.target.value })}
                      required
                    />
                    <Input
                      type="tel"
                      placeholder="Your Phone (optional)"
                      value={userInfoForm.phone}
                      onChange={(e) => setUserInfoForm({ ...userInfoForm, phone: e.target.value })}
                    />
                    <Input
                      placeholder="Your Address (optional)"
                      value={userInfoForm.address}
                      onChange={(e) => setUserInfoForm({ ...userInfoForm, address: e.target.value })}
                    />
                  </div>
                  <Button type="submit" className="flex items-center gap-2">
                    Update Information
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Emergency Contacts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-3"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-6 h-6 text-primary" /> Emergency Contacts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6">
                  {contacts.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No emergency contacts added yet.</p>
                  ) : (
                    contacts.map((contact, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border rounded-md bg-secondary/10">
                        <div>
                          <p className="font-semibold">{contact.name} <Badge variant="outline">{contact.relationship}</Badge></p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" /> {contact.email}</p>
                          <p className="text-sm text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" /> {contact.phone}</p>
                        </div>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteContact(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={handleAddContact} className="space-y-4 border-t pt-6">
                  <h3 className="text-lg font-semibold">Add New Contact</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      placeholder="Contact Name"
                      value={newContactForm.name}
                      onChange={(e) => setNewContactForm({ ...newContactForm, name: e.target.value })}
                      required
                    />
                    <Input
                      type="email"
                      placeholder="Contact Email"
                      value={newContactForm.email}
                      onChange={(e) => setNewContactForm({ ...newContactForm, email: e.target.value })}
                      required
                    />
                    <Input
                      type="tel"
                      placeholder="Contact Phone"
                      value={newContactForm.phone}
                      onChange={(e) => setNewContactForm({ ...newContactForm, phone: e.target.value })}
                      required
                    />
                    <Input
                      placeholder="Relationship (e.g., Family, Friend)"
                      value={newContactForm.relationship}
                      onChange={(e) => setNewContactForm({ ...newContactForm, relationship: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add Contact
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Alert History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="lg:col-span-3"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="w-6 h-6 text-primary" /> Alert History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {alertHistory.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No emergency alerts in history.</p>
                ) : (
                  <div className="space-y-4">
                    {alertHistory.map((alert, index) => (
                      <div key={index} className="p-4 border rounded-md bg-secondary/10">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertCircle className="w-4 h-4 text-red-500" />
                          <span className="font-semibold">{alert.event}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {formatDate(alert.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {alert.location}
                        </p>
                        {alert.video_path && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Video: {alert.video_path.split('/').pop()}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Emergency;