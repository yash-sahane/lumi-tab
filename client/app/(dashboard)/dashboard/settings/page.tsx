"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  User,
  Mail,
  Shield,
  Lock,
  Bell,
  CreditCard,
  Database,
  Trash2,
  Download,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { api, apiCall } from "@/lib/api";
import { useAuthStore } from "@/stores";
import {
  updateProfileSettingsSchema,
  changePasswordSchema,
  deleteAccountSchema,
  type UpdateProfileSettingsFormData,
  type ChangePasswordFormData,
  type DeleteAccountFormData,
} from "@/lib/validations";

// ─── Profile Tab ─────────────────────────────────────────────────────────────

function ProfileTab() {
  const { user, refreshUser } = useAuthStore();

  const form = useForm<UpdateProfileSettingsFormData>({
    resolver: zodResolver(updateProfileSettingsSchema),
    defaultValues: {
      name: user?.name ?? "",
      avatarUrl: user?.avatarUrl ?? "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateProfileSettingsFormData) =>
      apiCall(api.put("/users/me", data)),
    onSuccess: async () => {
      toast.success("Profile updated");
      await refreshUser();
    },
    onError: () => toast.error("Failed to update profile"),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5" />
          Profile
        </CardTitle>
        <CardDescription>Manage your personal information</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((d) => updateMutation.mutate(d))}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="avatarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Avatar URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/avatar.jpg"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            {/* Read-only account info */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-zinc-500">Email</p>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="h-4 w-4 text-zinc-400" />
                  <p className="text-zinc-900 dark:text-zinc-50">
                    {user?.email}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500">Plan</p>
                <Badge variant="secondary" className="mt-1">
                  {user?.planType || "BASIC"}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500">
                  Email Verified
                </p>
                <Badge
                  variant={user?.emailVerified ? "default" : "destructive"}
                  className="mt-1"
                >
                  {user?.emailVerified ? "Verified" : "Not verified"}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-500">
                  Member Since
                </p>
                <p className="text-zinc-900 dark:text-zinc-50 mt-1 flex items-center gap-1">
                  <Shield className="h-4 w-4 text-zinc-400" />
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              type="submit"
              disabled={updateMutation.isPending || !form.formState.isDirty}
            >
              {updateMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

// ─── Security Tab ────────────────────────────────────────────────────────────

function SecurityTab() {
  const form = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const changePwMutation = useMutation({
    mutationFn: (data: ChangePasswordFormData) =>
      apiCall(
        api.post("/auth/change-password", {
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        }),
      ),
    onSuccess: () => {
      toast.success("Password changed successfully");
      form.reset();
    },
    onError: () =>
      toast.error("Failed to change password. Check your current password."),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-5 w-5" />
          Change Password
        </CardTitle>
        <CardDescription>
          Update your password to keep your account secure
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((d) => changePwMutation.mutate(d))}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Current Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmNewPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={changePwMutation.isPending}>
              {changePwMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Update Password
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

// ─── Notifications Tab ───────────────────────────────────────────────────────

function NotificationsTab() {
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [paymentNotifs, setPaymentNotifs] = useState(true);
  const [requestNotifs, setRequestNotifs] = useState(true);
  const [marketingNotifs, setMarketingNotifs] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notification Preferences
        </CardTitle>
        <CardDescription>Choose what notifications you receive</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Email Notifications</Label>
              <p className="text-xs text-zinc-500">
                Receive important updates via email
              </p>
            </div>
            <Switch checked={emailNotifs} onCheckedChange={setEmailNotifs} />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Payment Alerts</Label>
              <p className="text-xs text-zinc-500">
                Notifications about billing and payments
              </p>
            </div>
            <Switch
              checked={paymentNotifs}
              onCheckedChange={setPaymentNotifs}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">
                Custom Request Updates
              </Label>
              <p className="text-xs text-zinc-500">
                Status updates on your design requests
              </p>
            </div>
            <Switch
              checked={requestNotifs}
              onCheckedChange={setRequestNotifs}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">
                Tips & Product Updates
              </Label>
              <p className="text-xs text-zinc-500">
                New features, tips, and product announcements
              </p>
            </div>
            <Switch
              checked={marketingNotifs}
              onCheckedChange={setMarketingNotifs}
            />
          </div>
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300">
          <CheckCircle2 className="mb-1 inline h-4 w-4" /> Critical
          notifications (security alerts, password changes) will always be
          delivered regardless of preferences.
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Billing Tab ─────────────────────────────────────────────────────────────

function BillingTab() {
  const { user } = useAuthStore();
  const router = useRouter();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Billing & Subscription
        </CardTitle>
        <CardDescription>Manage your plan and payment methods</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div>
            <p className="font-medium text-zinc-900 dark:text-zinc-50">
              Current Plan
            </p>
            <Badge variant="secondary" className="mt-1">
              {user?.planType || "BASIC"}
            </Badge>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/billing")}
          >
            Manage Billing
          </Button>
        </div>

        <p className="text-sm text-zinc-500">
          View invoices, change your plan, or update payment methods from the
          billing page.
        </p>
      </CardContent>
    </Card>
  );
}

// ─── Data & Privacy Tab ──────────────────────────────────────────────────────

function DataPrivacyTab() {
  const router = useRouter();
  const { logout } = useAuthStore();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [exporting, setExporting] = useState<"json" | "vcard" | null>(null);

  // Data export
  const handleExport = async (format: "json" | "vcard") => {
    setExporting(format);
    try {
      const res = await api.post(`/users/me/export?format=${format}`, null, {
        responseType: "blob",
      });
      const contentType =
        format === "vcard" ? "text/vcard" : "application/json";
      const ext = format === "vcard" ? "vcf" : "json";
      const blob = new Blob([res.data], { type: contentType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `lumitab-export.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`Data exported as ${format.toUpperCase()}`);
    } catch {
      toast.error("Failed to export data");
    } finally {
      setExporting(null);
    }
  };

  // Account deletion
  const deleteForm = useForm<DeleteAccountFormData>({
    resolver: zodResolver(deleteAccountSchema),
    defaultValues: { password: "", confirmation: "" },
  });

  const deleteMutation = useMutation({
    mutationFn: (data: DeleteAccountFormData) =>
      apiCall(api.delete("/users/me", { data: { password: data.password } })),
    onSuccess: async () => {
      toast.success("Account deleted");
      setShowDeleteDialog(false);
      await logout();
      router.push("/");
    },
    onError: () =>
      toast.error("Failed to delete account. Check your password."),
  });

  const onDeleteSubmit = (data: DeleteAccountFormData) => {
    if (data.confirmation !== "DELETE") {
      deleteForm.setError("confirmation", {
        message: 'Type "DELETE" to confirm',
      });
      return;
    }
    deleteMutation.mutate(data);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Export Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Export Your Data
            </CardTitle>
            <CardDescription>
              Download a copy of all your data — cards, analytics, and profile
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => handleExport("json")}
                disabled={exporting !== null}
              >
                {exporting === "json" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export as JSON
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => handleExport("vcard")}
                disabled={exporting !== null}
              >
                {exporting === "vcard" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Export vCard (.vcf)
              </Button>
            </div>
            <p className="text-xs text-zinc-500">
              JSON includes your profile, cards, analytics summary, and
              notifications. vCard exports your primary published card as a
              contact file.
            </p>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-200 dark:border-red-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <Trash2 className="h-5 w-5" />
              Delete Account
            </CardTitle>
            <CardDescription>
              Permanently delete your account and all associated data. This
              action cannot be undone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
            >
              Delete My Account
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="h-5 w-5" />
              Delete Account
            </DialogTitle>
            <DialogDescription>
              This will permanently delete your account, all cards, analytics,
              and uploaded files. Your published portfolio links will stop
              working immediately.
            </DialogDescription>
          </DialogHeader>
          <Form {...deleteForm}>
            <form
              onSubmit={deleteForm.handleSubmit(onDeleteSubmit)}
              className="space-y-4"
            >
              <FormField
                control={deleteForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Enter your password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={deleteForm.control}
                name="confirmation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Type <span className="font-mono font-bold">DELETE</span>{" "}
                      to confirm
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="DELETE" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setShowDeleteDialog(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  type="submit"
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Delete Forever
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ─── Main Settings Page ──────────────────────────────────────────────────────

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
          Settings
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 mt-2">
          Manage your account, security, and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="profile" className="gap-1.5 text-xs sm:text-sm">
            <User className="h-4 w-4 hidden sm:block" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5 text-xs sm:text-sm">
            <Lock className="h-4 w-4 hidden sm:block" />
            Security
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="gap-1.5 text-xs sm:text-sm"
          >
            <Bell className="h-4 w-4 hidden sm:block" />
            Alerts
          </TabsTrigger>
          <TabsTrigger value="billing" className="gap-1.5 text-xs sm:text-sm">
            <CreditCard className="h-4 w-4 hidden sm:block" />
            Billing
          </TabsTrigger>
          <TabsTrigger value="data" className="gap-1.5 text-xs sm:text-sm">
            <Database className="h-4 w-4 hidden sm:block" />
            Data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <ProfileTab />
        </TabsContent>

        <TabsContent value="security">
          <SecurityTab />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationsTab />
        </TabsContent>

        <TabsContent value="billing">
          <BillingTab />
        </TabsContent>

        <TabsContent value="data">
          <DataPrivacyTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
