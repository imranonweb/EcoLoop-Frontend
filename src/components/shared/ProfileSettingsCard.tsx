"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, Save, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { profileSchema, type ProfileInput } from "@/lib/validators";
import type { SessionUser } from "@/types";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

export function ProfileSettingsCard() {
  const router = useRouter();
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profile, setProfile] = useState<SessionUser | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
      address: "",
      image: "",
    },
  });

  const imageValue = watch("image");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{ success: boolean; data: SessionUser }>(
          "/api/profile"
        );
        if (active && res.data) {
          setProfile(res.data);
          reset({
            name: res.data.name || "",
            phone: res.data.phone || "",
            address: res.data.address || "",
            image: res.data.image || "",
          });
        }
      } catch (error) {
        if (active) {
          toast.error(
            error instanceof Error ? error.message : "Failed to load profile"
          );
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [reset]);

  const onSubmit = async (values: ProfileInput) => {
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        data: SessionUser;
      }>("/api/profile", {
        method: "PATCH",
        body: values,
      });

      setProfile(res.data);
      toast.success(res.message || "Profile updated successfully");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    }
  };

  if (loadingProfile) {
    return (
      <Card className="max-w-2xl">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72" />
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-20 w-20 rounded-2xl" />
            <Skeleton className="h-9 w-36" />
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl w-full min-w-0 rounded-2xl border-[#E2EAE5]">
      <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <CardTitle className="text-lg sm:text-xl">Profile Settings</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Manage your personal contact information and profile photo.
            </CardDescription>
          </div>
          {profile && (
            <Badge variant="emerald" className="uppercase tracking-wider">
              <ShieldCheck className="h-3.5 w-3.5" />
              {profile.role}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5" noValidate>
          <ImageUpload
            shape="avatar"
            folder="profiles"
            label="Upload Photo"
            value={imageValue || ""}
            onChange={(url) => setValue("image", url, { shouldDirty: true })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="space-y-1.5 min-w-0">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                placeholder="Your full name"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5 min-w-0">
              <Label htmlFor="profile-email">Email Address (Read-only)</Label>
              <div className="relative">
                <Input
                  id="profile-email"
                  value={profile?.email || ""}
                  disabled
                  className="bg-muted/60 pl-9"
                />
                <Mail className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-phone">Phone Number</Label>
            <Input
              id="profile-phone"
              type="tel"
              placeholder="+1 (555) 234-5678"
              {...register("phone")}
            />
            {errors.phone && (
              <p className="text-xs text-red-600">{errors.phone.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="profile-address">Default Pickup / Street Address</Label>
            <Textarea
              id="profile-address"
              placeholder="Street, apartment/suite, neighborhood..."
              {...register("address")}
            />
            {errors.address && (
              <p className="text-xs text-red-600">{errors.address.message}</p>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto rounded-full px-6">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
