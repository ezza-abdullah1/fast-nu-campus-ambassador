import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function validateFastEmail(email: string) {
  return /@lhr\.nu\.edu\.pk$/.test(email);
}

export default function Auth() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    const newErrors: any = {};
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!validateFastEmail(formData.email)) {
      newErrors.email = "Please use your FAST NU Lahore email (@lhr.nu.edu.pk)";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        toast({ title: "Error", description: error.message });
        setLoading(false);
        return;
      }

      toast({ title: "Welcome back!" });
      navigate("/");
    } catch (err) {
      console.error(err);
      toast({ title: "An unexpected error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    const newErrors: any = {};
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!validateFastEmail(formData.email)) {
      newErrors.email = "Please use your FAST NU Lahore email (@lhr.nu.edu.pk)";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        toast({ title: "Error", description: error.message });
        setLoading(false);
        return;
      }

      toast({ title: "Account created!" });
      navigate("/");
    } catch (err) {
      console.error(err);
      toast({ title: "An unexpected error occurred" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <h1 className="text-2xl font-semibold mb-4">Auth</h1>
      <div className="space-y-2">
        <Input name="email" placeholder="Email" value={formData.email} onChange={handleChange} />
        {errors.email && <div className="text-sm text-destructive">{errors.email}</div>}
        <Input name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} />
        {errors.password && <div className="text-sm text-destructive">{errors.password}</div>}
        <div className="flex gap-2">
          <Button onClick={handleLogin} disabled={loading}>{loading ? 'Logging in...' : 'Login'}</Button>
          <Button variant="secondary" onClick={handleSignup} disabled={loading}>{loading ? 'Signing up...' : 'Sign up'}</Button>
        </div>
      </div>
    </div>
  );
}