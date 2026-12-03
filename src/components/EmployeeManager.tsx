import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Users, Plus, Edit, Trash2, UserCheck, UserX, Upload, Download, FileSpreadsheet, User, Camera, CheckSquare, Square, ChevronsUpDown, Check, KeyRound, Shield, ShieldOff, QrCode, Crown, Eye, EyeOff, MapPinned } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { matchesEmployeeSearch } from '@/lib/employeeSearch';

interface StaffUser {
  id: string;
  uid: string;
  name: string;
  position: string;
  work_area: string;
  division?: string;
  is_active: boolean;
  created_at: string;
  photo_url?: string;
  is_admin?: boolean;
  is_site_admin?: boolean;
  is_manager?: boolean;
  employee_type?: string;
  show_attendance_status?: boolean;
  phone_number?: string;
  supervisor_uid?: string;
  hcga_approver_uid?: string;
  join_date?: string;
}

// Combobox component for editable dropdowns with auto-uppercase
const ComboboxField = ({ 
  value, 
  onValueChange, 
  options, 
  placeholder, 
  emptyText = "No option found." 
}: { 
  value: string; 
  onValueChange: (value: string) => void; 
  options: string[]; 
  placeholder: string;
  emptyText?: string;
}) => {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const upperValue = e.target.value.toUpperCase();
    setInputValue(upperValue);
    onValueChange(upperValue);
  };

  const handleSelect = (selectedValue: string) => {
    const upperValue = selectedValue.toUpperCase();
    setInputValue(upperValue);
    onValueChange(upperValue);
    setOpen(false);
  };

  return (
    <div className="flex gap-2">
      <Input
        value={inputValue}
        onChange={handleInputChange}
        placeholder={placeholder}
        className="flex-1"
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-10 p-0 shrink-0"
          >
            <ChevronsUpDown className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[300px] p-0">
          <Command>
            <CommandInput placeholder={`Search ${placeholder.toLowerCase()}...`} />
            <CommandList>
              <CommandEmpty>{emptyText}</CommandEmpty>
              <CommandGroup>
                {options.filter(Boolean).map((option) => (
                  <CommandItem
                    key={option}
                    value={option}
                    onSelect={() => handleSelect(option)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === option ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {option}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
};

const EmployeeSearchCombobox = ({ value, onChange, employees, placeholder }: {
  value: string;
  onChange: (value: string) => void;
  employees: { uid: string; name: string }[];
  placeholder: string;
}) => {
  const [open, setOpen] = useState(false);
  const selected = employees.find(e => e.uid === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
        >
          {selected ? `${selected.name} (${selected.uid})` : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[350px] p-0">
        <Command>
          <CommandInput placeholder="Cari nama atau UID..." />
          <CommandList>
            <CommandEmpty>Tidak ditemukan</CommandEmpty>
            <CommandGroup>
              <CommandItem value="none" onSelect={() => { onChange('none'); setOpen(false); }}>
                <Check className={cn("mr-2 h-4 w-4", (!value || value === 'none') ? "opacity-100" : "opacity-0")} />
                -- Tidak ada --
              </CommandItem>
              {employees.map(emp => (
                <CommandItem
                  key={emp.uid}
                  value={`${emp.name} ${emp.uid}`}
                  onSelect={() => { onChange(emp.uid); setOpen(false); }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === emp.uid ? "opacity-100" : "opacity-0")} />
                  {emp.name} ({emp.uid})
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

const EmployeeManager = () => {
  const [employees, setEmployees] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<StaffUser | null>(null);
  const [originalUid, setOriginalUid] = useState('');
  const [isUidChangeDialogOpen, setIsUidChangeDialogOpen] = useState(false);
  const [pendingSubmitEvent, setPendingSubmitEvent] = useState<React.FormEvent | null>(null);
  const [positions, setPositions] = useState<string[]>([]);
  const [workAreas, setWorkAreas] = useState<string[]>([]);
  const [divisions, setDivisions] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    uid: '',
    name: '',
    position: '',
    work_area: '',
    division: '',
    photo_url: '',
    employee_type: 'staff',
    phone_number: '',
    email: '',
    supervisor_uid: '',
    hcga_approver_uid: '',
    join_date: '',
    shift_type: 'regular',
    shift_available: false,
    leave_supervisor_only: false
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [isBatchDialogOpen, setIsBatchDialogOpen] = useState(false);
  const [batchFile, setBatchFile] = useState<File | null>(null);
  const [batchLoading, setBatchLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [workAreaFilter, setWorkAreaFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isMismatchDialogOpen, setIsMismatchDialogOpen] = useState(false);
  const [mismatchData, setMismatchData] = useState<Array<{
    userName: string;
    mismatches: string[];
  }>>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<Set<string>>(new Set());
  const [isBatchUpdateDialogOpen, setIsBatchUpdateDialogOpen] = useState(false);
  const [batchUpdateData, setBatchUpdateData] = useState({
    position: '',
    work_area: '',
    division: '',
    employee_type: '',
    supervisor_uid: '',
    hcga_approver_uid: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchEmployees();
    fetchDropdownData();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, workAreaFilter, typeFilter]);

  const logActivity = async (actionType: string, targetName: string, details?: any) => {
    try {
      const sessionData = localStorage.getItem('adminSession');
      if (!sessionData) return;
      
      const session = JSON.parse(sessionData);
      await supabase.from('admin_activity_logs').insert({
        admin_username: session.username,
        action_type: actionType,
        target_type: 'employee',
        target_name: targetName,
        details: details || {}
      });
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const fetchDropdownData = async () => {
    try {
      // Fetch positions
      const { data: positionData } = await supabase
        .from('staff_users')
        .select('position')
        .not('position', 'is', null)
        .neq('position', '');
      
      // Fetch work areas
      const { data: workAreaData } = await supabase
        .from('staff_users')
        .select('work_area')
        .not('work_area', 'is', null)
        .neq('work_area', '');
      
      // Fetch divisions
      const { data: divisionData } = await supabase
        .from('staff_users')
        .select('division')
        .not('division', 'is', null)
        .neq('division', '');

      // Extract unique values
      if (positionData) {
        const uniquePositions = [...new Set(positionData.map(item => item.position))].sort();
        setPositions(uniquePositions);
      }
      
      if (workAreaData) {
        const uniqueWorkAreas = [...new Set(workAreaData.map(item => item.work_area))].sort();
        setWorkAreas(uniqueWorkAreas);
      }
      
      if (divisionData) {
        const uniqueDivisions = [...new Set(divisionData.map(item => item.division))].sort();
        setDivisions(uniqueDivisions);
      }
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    }
  };

  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Resize to max 800px on longest side while maintaining aspect ratio
          const maxSize = 800;
          if (width > height && width > maxSize) {
            height = (height / width) * maxSize;
            width = maxSize;
          } else if (height > maxSize) {
            width = (width / height) * maxSize;
            height = maxSize;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Failed to compress image'));
              }
            },
            'image/jpeg',
            0.8 // 80% quality
          );
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    try {
      // Compress the image
      const compressedFile = await compressImage(file);
      
      // Check if compressed file is still too large (> 512KB)
      if (compressedFile.size > 512 * 1024) {
        toast({
          title: "Warning",
          description: "Image is still large after compression. It may take longer to upload.",
        });
      }

      setPhotoFile(compressedFile);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Error compressing image:', error);
      toast({
        title: "Error",
        description: "Failed to process image",
        variant: "destructive"
      });
    }
  };

  const uploadPhoto = async (employeeUid: string): Promise<string | null> => {
    if (!photoFile) return null;

    try {
      setUploadingPhoto(true);
      const fileExt = photoFile.name.split('.').pop();
      const fileName = `${employeeUid}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      // Delete old photo if exists
      if (editingEmployee?.photo_url) {
        const oldFileName = editingEmployee.photo_url.split('/').pop();
        if (oldFileName) {
          await supabase.storage
            .from('staff-photos')
            .remove([oldFileName]);
        }
      }

      // Upload new photo
      const { error: uploadError } = await supabase.storage
        .from('staff-photos')
        .upload(filePath, photoFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('staff-photos')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast({
        title: "Error",
        description: "Failed to upload photo",
        variant: "destructive"
      });
      return null;
    } finally {
      setUploadingPhoto(false);
    }
  };

  const fetchEmployees = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('staff_users')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch employees",
        variant: "destructive"
      });
    } else {
      setEmployees(data || []);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({
      uid: '',
      name: '',
      position: '',
      work_area: '',
      division: '',
      photo_url: '',
      employee_type: 'staff',
      phone_number: '',
      email: '',
      supervisor_uid: '',
      hcga_approver_uid: '',
      join_date: '',
      shift_type: 'regular',
      shift_available: false,
      leave_supervisor_only: false
    });
    setEditingEmployee(null);
    setPhotoFile(null);
    setPhotoPreview('');
  };

  const openDialog = (employee?: StaffUser) => {
    if (employee) {
      setEditingEmployee(employee);
      setOriginalUid(employee.uid);
      setFormData({
        uid: employee.uid,
        name: employee.name,
        position: employee.position,
        work_area: employee.work_area,
        division: employee.division || '',
        photo_url: employee.photo_url || '',
        employee_type: employee.employee_type || 'staff',
        phone_number: (employee as any).phone_number || '',
        email: (employee as any).email || '',
        supervisor_uid: (employee as any).supervisor_uid || '',
        hcga_approver_uid: (employee as any).hcga_approver_uid || '',
        join_date: (employee as any).join_date || '',
        shift_type: (employee as any).shift_type || 'regular',
        shift_available: !!(employee as any).shift_available,
        leave_supervisor_only: !!(employee as any).leave_supervisor_only
      });
      setPhotoPreview(employee.photo_url || '');
    } else {
      resetForm();
      setOriginalUid('');
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent, forceUidChange = false) => {
    e.preventDefault();
    
    if (!formData.uid || !formData.name || !formData.position || !formData.work_area) {
      toast({
        title: "Gagal",
        description: "Silakan lengkapi semua field yang wajib",
        variant: "destructive"
      });
      return;
    }

    // Check if UID is being changed (only for edit mode)
    const isUidChanged = editingEmployee && originalUid && formData.uid !== originalUid;
    
    // Show confirmation dialog if UID changed and not forced
    if (isUidChanged && !forceUidChange) {
      setPendingSubmitEvent(e);
      setIsUidChangeDialogOpen(true);
      return;
    }

    try {
      // If UID changed, use RPC function to update across all tables
      if (isUidChanged) {
        const { error: rpcError } = await supabase.rpc('update_staff_uid', {
          old_uid: originalUid,
          new_uid: formData.uid
        });

        if (rpcError) {
          toast({
            title: "Gagal Update UID",
            description: rpcError.message,
            variant: "destructive"
          });
          return;
        }
        
        await logActivity('update_uid', formData.name, { 
          old_uid: originalUid, 
          new_uid: formData.uid 
        });
        
        toast({
          title: "UID Berhasil Diubah",
          description: `UID diubah dari ${originalUid} ke ${formData.uid}. Semua data terkait telah diperbarui.`
        });
      }

      // Upload photo if selected
      let photoUrl = editingEmployee?.photo_url || null;
      if (photoFile) {
        const uploadedUrl = await uploadPhoto(formData.uid);
        if (uploadedUrl) {
          photoUrl = uploadedUrl;
        }
      }

      const employeeData: any = {
        name: formData.name,
        position: formData.position,
        work_area: formData.work_area,
        division: formData.division || null,
        photo_url: photoUrl,
        employee_type: formData.employee_type || 'staff',
        phone_number: formData.phone_number || null,
        email: formData.email || null,
        supervisor_uid: formData.supervisor_uid && formData.supervisor_uid !== 'none' ? formData.supervisor_uid : null,
        hcga_approver_uid: formData.hcga_approver_uid && formData.hcga_approver_uid !== 'none' ? formData.hcga_approver_uid : null,
        join_date: formData.join_date || null,
        shift_type: formData.shift_type || 'regular',
        shift_available: !!formData.shift_available,
        leave_supervisor_only: !!formData.leave_supervisor_only
      };

      if (editingEmployee) {
        // Update existing employee (UID already updated via RPC if changed)
        const { error } = await supabase
          .from('staff_users')
          .update(employeeData)
          .eq('uid', formData.uid); // Use new UID

        if (error) throw error;
        
        if (!isUidChanged) {
          await logActivity('update', formData.name, { uid: formData.uid, position: formData.position });
        }
        
        toast({
          title: "Berhasil",
          description: "Karyawan berhasil diperbarui"
        });
      } else {
        // Check if UID already exists
        const { data: existingEmployee } = await supabase
          .from('staff_users')
          .select('uid')
          .eq('uid', formData.uid)
          .maybeSingle();

        if (existingEmployee) {
          toast({
            title: "Gagal",
            description: "UID karyawan sudah ada",
            variant: "destructive"
          });
          return;
        }

        // Create new employee (include UID for new)
        const { error } = await supabase
          .from('staff_users')
          .insert([{ ...employeeData, uid: formData.uid }]);

        if (error) throw error;
        
        await logActivity('create', formData.name, { uid: formData.uid, position: formData.position });
        
        toast({
          title: "Berhasil",
          description: "Karyawan berhasil ditambahkan"
        });
      }

      setIsDialogOpen(false);
      resetForm();
      fetchEmployees();
    } catch (error) {
      console.error('Error saving employee:', error);
      toast({
        title: "Gagal",
        description: "Gagal menyimpan data karyawan",
        variant: "destructive"
      });
    }
  };

  const confirmUidChange = () => {
    setIsUidChangeDialogOpen(false);
    if (pendingSubmitEvent) {
      handleSubmit(pendingSubmitEvent, true);
      setPendingSubmitEvent(null);
    }
  };

  const toggleEmployeeStatus = async (employee: StaffUser) => {
    try {
      const { error } = await supabase
        .from('staff_users')
        .update({ is_active: !employee.is_active })
        .eq('id', employee.id);

      if (error) throw error;

      toast({
        title: "Berhasil",
        description: `Karyawan ${employee.is_active ? 'dinonaktifkan' : 'diaktifkan'} berhasil`
      });
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal memperbarui status karyawan",
        variant: "destructive"
      });
    }
  };

  const deleteEmployee = async (employee: StaffUser) => {
    try {
      const { error } = await supabase
        .from('staff_users')
        .delete()
        .eq('id', employee.id);

      if (error) throw error;

      await logActivity('delete', employee.name, { uid: employee.uid });

      toast({
        title: "Berhasil",
        description: "Karyawan berhasil dihapus"
      });
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal menghapus karyawan",
        variant: "destructive"
      });
    }
  };

  const resetPassword = async (employee: StaffUser) => {
    try {
      // Set password_hash to null so it uses default_user_password from app_settings
      const { error } = await supabase
        .from('staff_users')
        .update({ 
          password_hash: null,
          is_first_login: true
        })
        .eq('id', employee.id);

      if (error) throw error;

      await logActivity('reset_password', employee.name, { uid: employee.uid });

      toast({
        title: "Berhasil",
        description: `Password ${employee.name} berhasil direset ke default`
      });
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mereset password",
        variant: "destructive"
      });
    }
  };

  const resetAllPasswords = async () => {
    const confirmed = window.confirm('Reset SEMUA password karyawan ke default? Semua user harus ganti password saat login berikutnya.');
    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('staff_users')
        .update({ 
          password_hash: null, 
          is_first_login: true 
        })
        .neq('uid', '');

      if (error) throw error;

      await logActivity('reset_all_passwords', 'All Employees', { count: employees.length });

      toast({
        title: "Berhasil",
        description: `Semua password (${employees.length} karyawan) berhasil di-reset ke default`
      });
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mereset semua password",
        variant: "destructive"
      });
    }
  };

  const toggleAdminStatus = async (employee: StaffUser) => {
    try {
      const newAdminStatus = !employee.is_admin;
      // Staff Admin and Site Admin are mutually exclusive
      const updatePayload: any = { is_admin: newAdminStatus };
      if (newAdminStatus && employee.is_site_admin) {
        updatePayload.is_site_admin = false;
      }
      const { error } = await supabase
        .from('staff_users')
        .update(updatePayload)
        .eq('id', employee.id);

      if (error) throw error;

      await logActivity(newAdminStatus ? 'grant_admin' : 'revoke_admin', employee.name, { uid: employee.uid });

      toast({
        title: "Berhasil",
        description: `${employee.name} ${newAdminStatus ? 'dijadikan admin' : 'dicabut status adminnya'}`
      });
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mengubah status admin",
        variant: "destructive"
      });
    }
  };

  const toggleSiteAdminStatus = async (employee: StaffUser) => {
    try {
      const newStatus = !employee.is_site_admin;
      if (newStatus && !employee.work_area) {
        toast({
          title: "Gagal",
          description: "Karyawan harus memiliki Work Area terlebih dulu sebelum dijadikan Site Admin.",
          variant: "destructive"
        });
        return;
      }
      const updatePayload: any = { is_site_admin: newStatus };
      // Site Admin and Staff Admin are mutually exclusive
      if (newStatus && employee.is_admin) {
        updatePayload.is_admin = false;
      }
      const { error } = await supabase
        .from('staff_users')
        .update(updatePayload)
        .eq('id', employee.id);

      if (error) throw error;

      await logActivity(newStatus ? 'grant_site_admin' : 'revoke_site_admin', employee.name, { uid: employee.uid, work_area: employee.work_area });

      toast({
        title: "Berhasil",
        description: `${employee.name} ${newStatus ? `dijadikan Site Admin untuk area ${employee.work_area}` : 'dicabut status Site Admin-nya'}`
      });
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mengubah status Site Admin",
        variant: "destructive"
      });
    }
  };

  const toggleManagerStatus = async (employee: StaffUser) => {
    try {
      const newManagerStatus = !employee.is_manager;
      const { error } = await supabase
        .from('staff_users')
        .update({ is_manager: newManagerStatus })
        .eq('id', employee.id);

      if (error) throw error;

      await logActivity(newManagerStatus ? 'grant_manager' : 'revoke_manager', employee.name, { uid: employee.uid });

      toast({
        title: "Berhasil",
        description: `${employee.name} ${newManagerStatus ? 'dijadikan manajer' : 'dicabut status manajernya'}`
      });
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mengubah status manajer",
        variant: "destructive"
      });
    }
  };

  const toggleAttendanceStatusVisibility = async (employee: StaffUser) => {
    try {
      const newStatus = !employee.show_attendance_status;
      const { error } = await supabase
        .from('staff_users')
        .update({ show_attendance_status: newStatus })
        .eq('id', employee.id);

      if (error) throw error;

      await logActivity(newStatus ? 'enable_attendance_status' : 'disable_attendance_status', employee.name, { uid: employee.uid });

      toast({
        title: "Berhasil",
        description: `Status In/Out ${newStatus ? 'ditampilkan' : 'disembunyikan'} untuk ${employee.name}`
      });
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mengubah visibilitas status",
        variant: "destructive"
      });
    }
  };

  const toggleSelectEmployee = (employeeId: string) => {
    const newSelected = new Set(selectedEmployees);
    if (newSelected.has(employeeId)) {
      newSelected.delete(employeeId);
    } else {
      newSelected.add(employeeId);
    }
    setSelectedEmployees(newSelected);
  };

  const toggleSelectAll = () => {
    const filteredEmployees = employees.filter(emp => {
      const matchesSearch = matchesEmployeeSearch(emp, searchTerm);
      const matchesWorkArea = workAreaFilter === 'all' || emp.work_area === workAreaFilter;
      const matchesType = typeFilter === 'all' || (emp.employee_type || 'staff') === typeFilter;
      return matchesSearch && matchesWorkArea && matchesType;
    });

    if (selectedEmployees.size === filteredEmployees.length) {
      setSelectedEmployees(new Set());
    } else {
      setSelectedEmployees(new Set(filteredEmployees.map(emp => emp.id)));
    }
  };

  const handleBatchDelete = async () => {
    if (selectedEmployees.size === 0) return;

    try {
      const { error } = await supabase
        .from('staff_users')
        .delete()
        .in('id', Array.from(selectedEmployees));

      if (error) throw error;

      const deletedNames = employees
        .filter(emp => selectedEmployees.has(emp.id))
        .map(emp => emp.name)
        .join(', ');

      await logActivity('batch_delete', deletedNames, { count: selectedEmployees.size });

      toast({
        title: "Berhasil",
        description: `${selectedEmployees.size} karyawan berhasil dihapus`
      });

      setSelectedEmployees(new Set());
      fetchEmployees();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal menghapus karyawan",
        variant: "destructive"
      });
    }
  };

  const handleBatchUpdate = async () => {
    if (selectedEmployees.size === 0) return;

    if (!batchUpdateData.position && !batchUpdateData.work_area && !batchUpdateData.division && !batchUpdateData.employee_type && !batchUpdateData.supervisor_uid && !batchUpdateData.hcga_approver_uid) {
      toast({
        title: "Gagal",
        description: "Pilih minimal satu field untuk diupdate",
        variant: "destructive"
      });
      return;
    }

    try {
      const updatePayload: any = {};
      if (batchUpdateData.position) updatePayload.position = batchUpdateData.position;
      if (batchUpdateData.work_area) updatePayload.work_area = batchUpdateData.work_area;
      if (batchUpdateData.division) updatePayload.division = batchUpdateData.division;
      if (batchUpdateData.employee_type) updatePayload.employee_type = batchUpdateData.employee_type;
      if (batchUpdateData.supervisor_uid) updatePayload.supervisor_uid = batchUpdateData.supervisor_uid === 'none' ? null : batchUpdateData.supervisor_uid;
      if (batchUpdateData.hcga_approver_uid) updatePayload.hcga_approver_uid = batchUpdateData.hcga_approver_uid === 'none' ? null : batchUpdateData.hcga_approver_uid;

      const { error } = await supabase
        .from('staff_users')
        .update(updatePayload)
        .in('id', Array.from(selectedEmployees));

      if (error) throw error;

      const updatedNames = employees
        .filter(emp => selectedEmployees.has(emp.id))
        .map(emp => emp.name)
        .join(', ');

      await logActivity('batch_update', updatedNames, { 
        count: selectedEmployees.size, 
        updates: updatePayload 
      });

      toast({
        title: "Berhasil",
        description: `${selectedEmployees.size} karyawan berhasil diupdate`
      });

      setIsBatchUpdateDialogOpen(false);
      setBatchUpdateData({ position: '', work_area: '', division: '', employee_type: '', supervisor_uid: '', hcga_approver_uid: '' });
      setSelectedEmployees(new Set());
      fetchEmployees();
      fetchDropdownData();
    } catch (error) {
      toast({
        title: "Gagal",
        description: "Gagal mengupdate karyawan",
        variant: "destructive"
      });
    }
  };

  const downloadEmployeesExcel = async () => {
    try {
      let employeesToExport = employees;

      // If there are selected employees, export only those
      if (selectedEmployees.size > 0) {
        employeesToExport = employees.filter(emp => selectedEmployees.has(emp.id));
      }

      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Employees');

      // Define columns
      worksheet.columns = [
        { header: 'UID', key: 'uid', width: 12 },
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Position', key: 'position', width: 20 },
        { header: 'Work Area', key: 'workArea', width: 20 },
        { header: 'Division', key: 'division', width: 15 },
        { header: 'Employee Type', key: 'employeeType', width: 12 },
        { header: 'Status', key: 'status', width: 10 },
        { header: 'Created At', key: 'createdAt', width: 12 }
      ];

      // Add data rows
      employeesToExport.forEach(emp => {
        worksheet.addRow({
          uid: emp.uid,
          name: emp.name,
          position: emp.position,
          workArea: emp.work_area,
          division: emp.division || '',
          employeeType: emp.employee_type || 'staff',
          status: emp.is_active ? 'Active' : 'Inactive',
          createdAt: new Date(emp.created_at).toLocaleDateString('id-ID')
        });
      });

      // Style header row - BOLD + BLUE BACKGROUND + WHITE TEXT
      const headerRow = worksheet.getRow(1);
      headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF3B82F6' }
      };
      headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
      headerRow.height = 25;

      // Add borders to all cells
      worksheet.eachRow((row) => {
        row.eachCell((cell) => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        });
      });

      // Freeze header row
      worksheet.views = [{ state: 'frozen', ySplit: 1 }];

      // Add auto filter
      worksheet.autoFilter = {
        from: 'A1',
        to: `H${employeesToExport.length + 1}`
      };

      const fileName = selectedEmployees.size > 0 
        ? `employees_selected_${selectedEmployees.size}.xlsx`
        : `employees_all_${employees.length}.xlsx`;
      
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      saveAs(blob, fileName);
      
      toast({
        title: "Download Berhasil",
        description: `${employeesToExport.length} data karyawan telah didownload`
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({
        title: "Gagal",
        description: "Gagal mengexport data karyawan",
        variant: "destructive"
      });
    }
  };

  const downloadBatchQRCodes = async () => {
    let employeesToExport = employees;
    if (selectedEmployees.size > 0) {
      employeesToExport = employees.filter(emp => selectedEmployees.has(emp.id));
    }
    
    if (employeesToExport.length === 0) {
      toast({
        title: "Gagal",
        description: "Tidak ada karyawan untuk didownload",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Memproses",
      description: `Mengunduh ${employeesToExport.length} QR Code...`
    });
    
    // Create PDF with jsPDF
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const qrSize = 50;
    const margin = 15;
    const cols = 3;
    const rows = 4;
    const itemsPerPage = cols * rows;
    
    for (let i = 0; i < employeesToExport.length; i++) {
      const emp = employeesToExport[i];
      const pageIndex = Math.floor(i / itemsPerPage);
      const itemIndex = i % itemsPerPage;
      
      if (itemIndex === 0 && i > 0) {
        pdf.addPage();
      }
      
      const col = itemIndex % cols;
      const row = Math.floor(itemIndex / cols);
      const x = margin + col * ((pageWidth - 2 * margin) / cols);
      const y = margin + row * (qrSize + 25);
      
      try {
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(emp.uid)}&format=png`;
        const response = await fetch(qrUrl);
        const blob = await response.blob();
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
        
        pdf.addImage(base64, 'PNG', x, y, qrSize, qrSize);
        pdf.setFontSize(8);
        pdf.text(emp.name.substring(0, 20), x + qrSize / 2, y + qrSize + 4, { align: 'center' });
        pdf.setFontSize(7);
        pdf.text(emp.uid, x + qrSize / 2, y + qrSize + 8, { align: 'center' });
      } catch (error) {
        console.error(`Failed to add QR for ${emp.uid}:`, error);
      }
    }
    
    pdf.save(`QR_Codes_${employeesToExport.length}_employees.pdf`);
    
    toast({
      title: "Berhasil",
      description: `${employeesToExport.length} QR Code telah diunduh`
    });
  };

  const exportTemplate = async (format: 'xlsx' | 'csv') => {
    try {
      if (format === 'csv') {
        // Use XLSX for CSV export
        const templateData = [
          { 'UID': 'EMP001', 'Name': 'John Doe', 'Position': 'Manager', 'Work Area': 'Office A', 'Division': 'IT', 'Employee Type': 'staff' },
          { 'UID': 'EMP002', 'Name': 'Jane Smith', 'Position': 'Staff', 'Work Area': 'Office B', 'Division': 'HR', 'Employee Type': 'primary' }
        ];
        const ws = XLSX.utils.json_to_sheet(templateData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Employee Template');
        XLSX.writeFile(wb, 'employee_template.csv');
      } else {
        // Use ExcelJS for XLSX with styling
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Employee Template');

        worksheet.columns = [
          { header: 'UID', key: 'uid', width: 12 },
          { header: 'Name', key: 'name', width: 25 },
          { header: 'Position', key: 'position', width: 20 },
          { header: 'Work Area', key: 'workArea', width: 20 },
          { header: 'Division', key: 'division', width: 15 },
          { header: 'Employee Type', key: 'employeeType', width: 15 }
        ];

        // Add sample data
        worksheet.addRow({ uid: 'EMP001', name: 'John Doe', position: 'Manager', workArea: 'Office A', division: 'IT', employeeType: 'staff' });
        worksheet.addRow({ uid: 'EMP002', name: 'Jane Smith', position: 'Staff', workArea: 'Office B', division: 'HR', employeeType: 'primary' });

        // Style header row
        const headerRow = worksheet.getRow(1);
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        headerRow.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF3B82F6' }
        };
        headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
        headerRow.height = 25;

        // Add borders
        worksheet.eachRow((row) => {
          row.eachCell((cell) => {
            cell.border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, 'employee_template.xlsx');
      }
      
      toast({
        title: "Template Exported",
        description: `${format.toUpperCase()} template file has been downloaded`
      });
    } catch (error) {
      console.error('Export template error:', error);
      toast({
        title: "Gagal",
        description: "Gagal mengexport template",
        variant: "destructive"
      });
    }
  };

  const handleBatchUpload = async () => {
    if (!batchFile) return;

    setBatchLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          let workbook;
          
          if (batchFile.name.endsWith('.csv')) {
            const csvData = data as string;
            workbook = XLSX.read(csvData, { type: 'string' });
          } else {
            workbook = XLSX.read(data, { type: 'array' });
          }
          
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          // Fetch existing data for validation
          const { data: existingPositions } = await supabase
            .from('staff_users')
            .select('position')
            .not('position', 'is', null);
          
          const { data: existingWorkAreas } = await supabase
            .from('staff_users')
            .select('work_area')
            .not('work_area', 'is', null);
          
          const { data: existingDivisions } = await supabase
            .from('staff_users')
            .select('division')
            .not('division', 'is', null);

          // Convert to unique arrays (lowercase for comparison)
          const uniquePositions = [...new Set(existingPositions?.map(p => p.position.toLowerCase()) || [])];
          const uniqueWorkAreas = [...new Set(existingWorkAreas?.map(w => w.work_area.toLowerCase()) || [])];
          const uniqueDivisions = [...new Set(existingDivisions?.map(d => d.division?.toLowerCase()).filter(Boolean) || [])];

          const employeesToAdd = [];
          const errors = [];
          const duplicateUIDs = [];
          const mismatches: Array<{ userName: string; mismatches: string[] }> = [];

          // Check existing UIDs
          const { data: existingEmployees } = await supabase
            .from('staff_users')
            .select('uid');
          
          const existingUIDs = new Set(existingEmployees?.map(emp => emp.uid) || []);

          for (let i = 0; i < jsonData.length; i++) {
            const row = jsonData[i] as any;
            const rowNum = i + 2; // +2 because of header row and 0-based index

            const uid = row['UID'] || row['uid'];
            let name = row['Name'] || row['name'];
            const position = row['Position'] || row['position'];
            const work_area = row['Work Area'] || row['work_area'] || row['WorkArea'];
            const division = row['Division'] || row['division'];

            if (!uid || !name || !position || !work_area) {
              errors.push(`Baris ${rowNum}: Field wajib tidak lengkap (UID, Name, Position, Work Area)`);
              continue;
            }

            if (existingUIDs.has(uid)) {
              duplicateUIDs.push(`${uid} (Baris ${rowNum})`);
              continue;
            }

            // Auto-uppercase name
            name = name.trim().toUpperCase();

            // Collect mismatches for this employee
            const userMismatches: string[] = [];
            
            if (position && !uniquePositions.includes(position.toLowerCase())) {
              userMismatches.push(`Position "${position}" tidak ditemukan dalam data existing`);
            }
            
            if (work_area && !uniqueWorkAreas.includes(work_area.toLowerCase())) {
              userMismatches.push(`Work Area "${work_area}" tidak ditemukan dalam data existing`);
            }
            
            if (division && !uniqueDivisions.includes(division.toLowerCase())) {
              userMismatches.push(`Division "${division}" tidak ditemukan dalam data existing`);
            }
            
            if (userMismatches.length > 0) {
              mismatches.push({
                userName: name,
                mismatches: userMismatches
              });
            }

            employeesToAdd.push({
              uid,
              name,
              position,
              work_area,
              division: division || null
            });
          }

          if (errors.length > 0 || duplicateUIDs.length > 0) {
            let errorMessage = '';
            if (errors.length > 0) {
              errorMessage += `Error validasi:\n${errors.join('\n')}`;
            }
            if (duplicateUIDs.length > 0) {
              errorMessage += `${errors.length > 0 ? '\n\n' : ''}UID sudah ada:\n${duplicateUIDs.join(', ')}`;
            }
            
            toast({
              title: "Import Gagal",
              description: errorMessage,
              variant: "destructive"
            });
            setBatchLoading(false);
            return;
          }

          if (employeesToAdd.length === 0) {
            toast({
              title: "Tidak Ada Data",
              description: "Tidak ada data valid untuk diimport",
              variant: "destructive"
            });
            setBatchLoading(false);
            return;
          }

          // Insert all employees (including those with mismatches)
          const { error } = await supabase
            .from('staff_users')
            .insert(employeesToAdd);

          if (error) throw error;

          toast({
            title: "Import Berhasil",
            description: `${employeesToAdd.length} karyawan berhasil ditambahkan`
          });

          // Show mismatch dialog if there are mismatches
          if (mismatches.length > 0) {
            setMismatchData(mismatches);
            setIsMismatchDialogOpen(true);
          }

          setIsBatchDialogOpen(false);
          setBatchFile(null);
          fetchEmployees();
          fetchDropdownData();

        } catch (error) {
          console.error('Error processing file:', error);
          toast({
            title: "Error",
            description: "Gagal memproses file. Pastikan format file benar.",
            variant: "destructive"
          });
        }
        setBatchLoading(false);
      };

      if (batchFile.name.endsWith('.csv')) {
        reader.readAsText(batchFile);
      } else {
        reader.readAsArrayBuffer(batchFile);
      }
    } catch (error) {
      console.error('Error reading file:', error);
      toast({
        title: "Error",
        description: "Gagal membaca file",
        variant: "destructive"
      });
      setBatchLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Employee Management
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={resetAllPasswords}
              className="text-orange-600 border-orange-300 hover:bg-orange-50"
            >
              <KeyRound className="h-4 w-4 mr-2" />
              Reset All Passwords
            </Button>
            <Button
              variant="outline"
              onClick={downloadBatchQRCodes}
            >
              <QrCode className="h-4 w-4 mr-2" />
              {selectedEmployees.size > 0 ? `Download ${selectedEmployees.size} QR` : 'Download All QR'}
            </Button>
            <Button
              variant="outline"
              onClick={() => exportTemplate('xlsx')}
            >
              <Download className="h-4 w-4 mr-2" />
              Template XLSX
            </Button>
            <Button
              variant="outline"
              onClick={() => exportTemplate('csv')}
            >
              <Download className="h-4 w-4 mr-2" />
              Template CSV
            </Button>
            <Dialog open={isBatchDialogOpen} onOpenChange={setIsBatchDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary">
                  <Upload className="h-4 w-4 mr-2" />
                  Batch Add
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Batch Add Employees</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="batch-file">Upload File (XLSX/CSV)</Label>
                    <Input
                      id="batch-file"
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={(e) => setBatchFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">Format yang diperlukan:</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      <li>• <strong>UID</strong>: Unique employee ID (required)</li>
                      <li>• <strong>Name</strong>: Full name (required)</li>
                      <li>• <strong>Position</strong>: Job position (required)</li>
                      <li>• <strong>Work Area</strong>: Work location (required)</li>
                      <li>• <strong>Division</strong>: Department (optional)</li>
                    </ul>
                  </div>
                  
                  <div className="flex gap-2 pt-4">
                    <Button 
                      onClick={handleBatchUpload}
                      disabled={!batchFile || batchLoading}
                      className="flex-1"
                    >
                      {batchLoading ? 'Processing...' : 'Upload & Add'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => {
                        setIsBatchDialogOpen(false);
                        setBatchFile(null);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => openDialog()} className="gradient-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Employee
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingEmployee ? 'Edit Employee' : 'Add New Employee'}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="uid">Employee UID *</Label>
                      <Input
                        id="uid"
                        value={formData.uid}
                        onChange={(e) => setFormData({...formData, uid: e.target.value})}
                        placeholder="e.g., EMP001"
                      />
                      {editingEmployee && formData.uid !== originalUid && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          ⚠️ Mengubah UID akan update semua data attendance, score, dan checklist
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Enter full name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="position">Position *</Label>
                      <ComboboxField
                        value={formData.position}
                        onValueChange={(value) => setFormData({...formData, position: value})}
                        options={positions}
                        placeholder="Pilih atau ketik position baru"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="work_area">Work Area *</Label>
                      <ComboboxField
                        value={formData.work_area}
                        onValueChange={(value) => setFormData({...formData, work_area: value})}
                        options={workAreas}
                        placeholder="Pilih atau ketik work area baru"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="division">Division (Optional)</Label>
                      <ComboboxField
                        value={formData.division}
                        onValueChange={(value) => setFormData({...formData, division: value})}
                        options={divisions}
                        placeholder="Pilih atau ketik division baru"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="employee_type">Employee Type</Label>
                      <Select
                        value={formData.employee_type}
                        onValueChange={(value) => setFormData({...formData, employee_type: value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select employee type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="staff">Staff</SelectItem>
                          <SelectItem value="primary">Primary (Operator)</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Primary: jam masuk 07:00, wajib P2H & Toolbox. Staff: jam masuk 08:00/08:30.
                      </p>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <div className="flex items-center justify-between rounded-md border p-3">
                        <div className="space-y-0.5 pr-4">
                          <Label htmlFor="shift_available" className="text-sm font-medium">
                            Izinkan Mode Shift (Lintas Hari)
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Jika aktif, di halaman presensi karyawan ini akan muncul pilihan mode
                            <span className="font-semibold"> Reguler / Shift </span>
                            di atas tombol Clock In/Out. Mode Shift dipakai untuk jam kerja lintas tengah malam
                            (misal masuk malam, pulang pagi berikutnya) — record tetap tercatat pada tanggal shift dimulai
                            dan tidak ke-reset di jam 00:00.
                          </p>
                        </div>
                        <Switch
                          id="shift_available"
                          checked={!!formData.shift_available}
                          onCheckedChange={(checked) => setFormData({ ...formData, shift_available: checked })}
                        />
                      </div>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <div className="flex items-center justify-between rounded-md border p-3">
                        <div className="space-y-0.5 pr-4">
                          <Label htmlFor="leave_supervisor_only" className="text-sm font-medium">
                            Cuti: Cukup Approval Atasan (tanpa HC&amp;GA)
                          </Label>
                          <p className="text-xs text-muted-foreground">
                            Jika aktif, semua permintaan cuti karyawan ini otomatis hanya perlu persetujuan Atasan — sisa cuti langsung berkurang setelah Atasan menyetujui. Karyawan tidak perlu mencentang manual setiap kali mengajukan.
                          </p>
                        </div>
                        <Switch
                          id="leave_supervisor_only"
                          checked={!!formData.leave_supervisor_only}
                          onCheckedChange={(checked) => setFormData({ ...formData, leave_supervisor_only: checked })}
                        />
                      </div>
                    </div>


                    <div className="space-y-2">
                      <Label htmlFor="phone_number">No. WhatsApp (Optional)</Label>
                      <Input
                        id="phone_number"
                        value={formData.phone_number}
                        onChange={(e) => setFormData({...formData, phone_number: e.target.value})}
                        placeholder="e.g., 6281234567890"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email (Optional)</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="e.g., nama@email.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="join_date">Tanggal Mulai Kerja (Optional)</Label>
                      <Input
                        id="join_date"
                        type="date"
                        value={formData.join_date}
                        onChange={(e) => setFormData({...formData, join_date: e.target.value})}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Atasan (Optional)</Label>
                      <EmployeeSearchCombobox
                        value={formData.supervisor_uid}
                        onChange={(value) => setFormData({...formData, supervisor_uid: value})}
                        employees={employees.filter(e => e.uid !== formData.uid)}
                        placeholder="Cari nama atau UID atasan..."
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label>HC&GA Site Approver (Optional)</Label>
                      <EmployeeSearchCombobox
                        value={formData.hcga_approver_uid}
                        onChange={(value) => setFormData({...formData, hcga_approver_uid: value})}
                        employees={employees.filter(e => e.uid !== formData.uid)}
                        placeholder="Cari nama atau UID HC&GA..."
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="photo">Photo (Optional)</Label>
                      <div className="flex items-center gap-4">
                        {photoPreview ? (
                          <div className="relative">
                            <img
                              src={photoPreview}
                              alt="Preview"
                              className="w-16 h-16 rounded-full object-cover border-2 border-primary"
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                              onClick={() => {
                                setPhotoFile(null);
                                setPhotoPreview(null);
                              }}
                            >
                              ×
                            </Button>
                          </div>
                        ) : (
                          <div className="w-16 h-16 rounded-full bg-muted border-2 border-dashed border-muted-foreground flex items-center justify-center">
                            <User className="w-8 h-8 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1">
                          <Input
                            id="photo"
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoSelect}
                            className="cursor-pointer"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Max 512KB (akan dikompres otomatis)
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button type="submit" className="flex-1 gradient-primary" disabled={uploadingPhoto}>
                      {uploadingPhoto ? 'Uploading...' : editingEmployee ? 'Update' : 'Add'} Employee
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsDialogOpen(false);
                        resetForm();
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            
            {/* UID Change Confirmation Dialog */}
            <AlertDialog open={isUidChangeDialogOpen} onOpenChange={setIsUidChangeDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>⚠️ Ubah UID Karyawan?</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-2">
                    <p>
                      UID akan diubah dari <strong>"{originalUid}"</strong> menjadi <strong>"{formData.uid}"</strong>.
                    </p>
                    <p className="text-sm">Semua data berikut akan ikut terupdate:</p>
                    <ul className="text-sm list-disc list-inside space-y-1">
                      <li>Attendance records</li>
                      <li>Daily scores</li>
                      <li>P2H/Toolbox checklist</li>
                      <li>Monthly rankings</li>
                    </ul>
                    <p className="text-amber-600 dark:text-amber-400 font-medium mt-2">
                      Pastikan UID baru sudah benar!
                    </p>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setPendingSubmitEvent(null)}>Batal</AlertDialogCancel>
                  <AlertDialogAction onClick={confirmUidChange} className="bg-amber-600 hover:bg-amber-700">
                    Ya, Ubah UID
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters Section */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search by Name */}
            <div className="flex-1">
              <Label htmlFor="search-name" className="text-sm mb-2 block">
                Cari Nama / UID Employee
              </Label>
              <Input
                id="search-name"
                type="text"
                placeholder="Ketik nama atau UID employee..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Work Area Filter */}
            <div className="w-full sm:w-64">
              <Label htmlFor="filter-work-area" className="text-sm mb-2 block">
                Filter Work Area
              </Label>
              <Select value={workAreaFilter} onValueChange={setWorkAreaFilter}>
                <SelectTrigger id="filter-work-area">
                  <SelectValue placeholder="Pilih work area" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Work Area</SelectItem>
                  {workAreas.filter(Boolean).map((workArea) => (
                    <SelectItem key={workArea} value={workArea}>
                      {workArea}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Employee Type Filter */}
            <div className="w-full sm:w-56">
              <Label htmlFor="filter-emp-type" className="text-sm mb-2 block">
                Filter Tipe Karyawan
              </Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger id="filter-emp-type">
                  <SelectValue placeholder="Pilih tipe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                  <SelectItem value="primary">Primary (Operator)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Total Count and Actions */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="select-all"
                  checked={selectedEmployees.size > 0 && selectedEmployees.size === employees.filter(emp => {
                    const matchesSearch = matchesEmployeeSearch(emp, searchTerm);
                    const matchesWorkArea = workAreaFilter === 'all' || emp.work_area === workAreaFilter;
                    const matchesType = typeFilter === 'all' || (emp.employee_type || 'staff') === typeFilter;
                    return matchesSearch && matchesWorkArea && matchesType;
                  }).length}
                  onCheckedChange={toggleSelectAll}
                />
                <Label htmlFor="select-all" className="text-sm cursor-pointer">
                  Pilih Semua
                </Label>
              </div>
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>
                  Total Employee: <strong className="text-foreground">
                    {employees.filter(emp => {
                      const matchesSearch = matchesEmployeeSearch(emp, searchTerm);
                      const matchesWorkArea = workAreaFilter === 'all' || emp.work_area === workAreaFilter;
                      const matchesType = typeFilter === 'all' || (emp.employee_type || 'staff') === typeFilter;
                      return matchesSearch && matchesWorkArea && matchesType;
                    }).length}
                  </strong> dari {employees.length}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadEmployeesExcel}
                  className="ml-2"
                >
                  <Download className="h-3 w-3 mr-1" />
                  Excel
                </Button>
              </div>
              
              {selectedEmployees.size > 0 && (
                <Badge variant="secondary" className="text-sm">
                  {selectedEmployees.size} dipilih
                </Badge>
              )}
            </div>

            {/* Batch Actions */}
            {selectedEmployees.size > 0 && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsBatchUpdateDialogOpen(true)}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Batch Update
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="h-3 w-3 mr-1" />
                      Batch Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete {selectedEmployees.size} Karyawan?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Apakah Anda yakin ingin menghapus {selectedEmployees.size} karyawan yang dipilih? 
                        Tindakan ini tidak dapat dibatalkan dan akan menghapus semua data absensi mereka.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Batal</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleBatchDelete}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Hapus Semua
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8">Loading employees...</div>
        ) : employees.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No employees found. Add your first employee to get started.
          </div>
        ) : (() => {
          const filteredEmployees = employees.filter(emp => {
            const matchesSearch = matchesEmployeeSearch(emp, searchTerm);
            const matchesWorkArea = workAreaFilter === 'all' || emp.work_area === workAreaFilter;
            const matchesType = typeFilter === 'all' || (emp.employee_type || 'staff') === typeFilter;
            return matchesSearch && matchesWorkArea && matchesType;
          });
          
          const totalPages = Math.ceil(filteredEmployees.length / itemsPerPage);
          const startIndex = (currentPage - 1) * itemsPerPage;
          const endIndex = startIndex + itemsPerPage;
          const currentEmployees = filteredEmployees.slice(startIndex, endIndex);
          
          return (
            <>
              <div className="space-y-4">
                {currentEmployees.map((employee) => (
              <div
                key={employee.id}
                className="rounded-lg p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors"
              >
                {/* Checkbox */}
                <div className="flex-shrink-0">
                  <Checkbox
                    checked={selectedEmployees.has(employee.id)}
                    onCheckedChange={() => toggleSelectEmployee(employee.id)}
                  />
                </div>
                
                {/* Employee Photo */}
                <div className="flex-shrink-0">
                  {employee.photo_url ? (
                    <img 
                      src={employee.photo_url} 
                      alt={employee.name}
                      className="object-cover"
                      style={{ width: '400px', height: '120px' }}
                    />
                  ) : (
                    <div className="bg-muted flex items-center justify-center" style={{ width: '400px', height: '120px' }}>
                      <User className="w-12 h-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h3 className="font-semibold text-foreground">{employee.name}</h3>
                    <Badge variant={employee.is_active ? "default" : "secondary"}>
                      {employee.is_active ? "Active" : "Inactive"}
                    </Badge>
                    {employee.is_admin && (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-300">
                        <Shield className="h-3 w-3 mr-1" />
                        Admin
                      </Badge>
                    )}
                    {employee.is_site_admin && (
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-800 border-emerald-300">
                        <MapPinned className="h-3 w-3 mr-1" />
                        Site Admin
                      </Badge>
                    )}
                    {employee.is_manager && (
                      <Badge variant="secondary" className="bg-purple-100 text-purple-800 border-purple-300">
                        <Crown className="h-3 w-3 mr-1" />
                        Manager
                      </Badge>
                    )}
                    {employee.show_attendance_status && (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 border-blue-300">
                        <Eye className="h-3 w-3 mr-1" />
                        Status In/Out
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">UID:</span> {employee.uid}
                    </div>
                    <div>
                      <span className="font-medium">Position:</span> {employee.position}
                    </div>
                    <div>
                      <span className="font-medium">Work Area:</span> {employee.work_area}
                    </div>
                    {employee.division && (
                      <div>
                        <span className="font-medium">Division:</span> {employee.division}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    {/* Reset Password Button */}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          title="Reset Password"
                        >
                          <KeyRound className="h-4 w-4 text-orange-500" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Reset Password</AlertDialogTitle>
                          <AlertDialogDescription>
                            Reset password {employee.name} ke default? User akan diminta ganti password saat login berikutnya.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Batal</AlertDialogCancel>
                          <AlertDialogAction onClick={() => resetPassword(employee)}>
                            Reset Password
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                    
                    {/* Toggle Admin Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAdminStatus(employee)}
                      title={employee.is_admin ? "Cabut Admin" : "Jadikan Admin"}
                    >
                      {employee.is_admin ? (
                        <ShieldOff className="h-4 w-4 text-amber-600" />
                      ) : (
                        <Shield className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>

                    {/* Toggle Site Admin Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleSiteAdminStatus(employee)}
                      title={employee.is_site_admin ? `Cabut Site Admin (${employee.work_area})` : "Jadikan Site Admin (akses terbatas ke area kerjanya)"}
                    >
                      <MapPinned className={`h-4 w-4 ${employee.is_site_admin ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                    </Button>
                    
                    
                    {/* Toggle Manager Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleManagerStatus(employee)}
                      title={employee.is_manager ? "Cabut Manager" : "Jadikan Manager"}
                    >
                      <Crown className={`h-4 w-4 ${employee.is_manager ? 'text-purple-600' : 'text-muted-foreground'}`} />
                    </Button>

                    {/* Toggle Attendance Status Visibility */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleAttendanceStatusVisibility(employee)}
                      title={employee.show_attendance_status ? "Sembunyikan Status In/Out" : "Tampilkan Status In/Out"}
                    >
                      {employee.show_attendance_status ? (
                        <Eye className="h-4 w-4 text-blue-600" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                    
                    {/* Toggle Active Status */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleEmployeeStatus(employee)}
                      title={employee.is_active ? "Nonaktifkan" : "Aktifkan"}
                    >
                      {employee.is_active ? (
                        <UserX className="h-4 w-4" />
                      ) : (
                        <UserCheck className="h-4 w-4" />
                      )}
                    </Button>
                    
                    {/* Edit Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openDialog(employee)}
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    
                    {/* Delete Button */}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" size="sm" title="Hapus">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete {employee.name}? This action cannot be undone and will also delete all their attendance records.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteEmployee(employee)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            ))}
              </div>
              
              {/* No results message */}
              {filteredEmployees.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Tidak ada employee yang sesuai dengan filter.
                </div>
              )}
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                  <div className="text-sm text-muted-foreground">
                    Halaman {currentPage} dari {totalPages} (Total: {filteredEmployees.length} employees)
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Sebelumnya
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Selanjutnya
                    </Button>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </CardContent>
      
      {/* Mismatch Dialog */}
      <Dialog open={isMismatchDialogOpen} onOpenChange={setIsMismatchDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-yellow-600 flex items-center gap-2">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Peringatan: Data Tidak Sesuai
              </DialogTitle>
            </div>
            <DialogDescription>
              Data berikut berhasil disimpan, namun memiliki nilai yang tidak sesuai dengan data existing:
            </DialogDescription>
          </DialogHeader>
          
          <div className="max-h-[400px] overflow-y-auto pr-4">
            <div className="space-y-3">
              {mismatchData.map((item, idx) => (
                <div key={idx} className="border-l-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20 p-3 rounded-r">
                  <p className="font-semibold text-gray-800 dark:text-gray-200">• {item.userName}</p>
                  <ul className="ml-4 mt-1 space-y-1">
                    {item.mismatches.map((msg, i) => (
                      <li key={i} className="text-sm text-gray-700 dark:text-gray-300">- {msg}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={() => setIsMismatchDialogOpen(false)}>
              Tutup
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Batch Update Dialog */}
      <Dialog open={isBatchUpdateDialogOpen} onOpenChange={setIsBatchUpdateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Batch Update ({selectedEmployees.size} Karyawan)</DialogTitle>
            <DialogDescription>
              Update Position, Work Area, dan/atau Division untuk {selectedEmployees.size} karyawan yang dipilih
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="batch-position">Position (Optional)</Label>
              <ComboboxField
                value={batchUpdateData.position}
                onValueChange={(value) => setBatchUpdateData({...batchUpdateData, position: value})}
                options={positions}
                placeholder="Pilih atau ketik position baru (tidak diubah jika kosong)"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="batch-work-area">Work Area (Optional)</Label>
              <ComboboxField
                value={batchUpdateData.work_area}
                onValueChange={(value) => setBatchUpdateData({...batchUpdateData, work_area: value})}
                options={workAreas}
                placeholder="Pilih atau ketik work area baru (tidak diubah jika kosong)"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="batch-division">Division (Optional)</Label>
              <ComboboxField
                value={batchUpdateData.division}
                onValueChange={(value) => setBatchUpdateData({...batchUpdateData, division: value})}
                options={divisions}
                placeholder="Pilih atau ketik division baru (tidak diubah jika kosong)"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="batch-employee-type">Employee Type (Optional)</Label>
              <Select
                value={batchUpdateData.employee_type}
                onValueChange={(value) => setBatchUpdateData({...batchUpdateData, employee_type: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih tipe karyawan (tidak diubah jika kosong)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="staff">Staff (Reguler)</SelectItem>
                  <SelectItem value="primary">Primary (Nilai lebih tinggi)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Atasan (Optional)</Label>
              <Select
                value={batchUpdateData.supervisor_uid}
                onValueChange={(value) => setBatchUpdateData({...batchUpdateData, supervisor_uid: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih atasan (tidak diubah jika kosong)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- Hapus atasan --</SelectItem>
                  {employees.map(emp => (
                    <SelectItem key={emp.uid} value={emp.uid}>{emp.name} ({emp.uid})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>HC&GA Site Approver (Optional)</Label>
              <Select
                value={batchUpdateData.hcga_approver_uid}
                onValueChange={(value) => setBatchUpdateData({...batchUpdateData, hcga_approver_uid: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih HC&GA Site (tidak diubah jika kosong)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">-- Hapus HC&GA --</SelectItem>
                  {employees.map(emp => (
                    <SelectItem key={emp.uid} value={emp.uid}>{emp.name} ({emp.uid})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                💡 Field yang tidak dipilih tidak akan diubah. Pilih minimal satu field untuk update.
              </p>
            </div>
            
            <div className="flex gap-2 pt-4">
              <Button 
                onClick={handleBatchUpdate}
                className="flex-1"
                disabled={!batchUpdateData.position && !batchUpdateData.work_area && !batchUpdateData.division && !batchUpdateData.employee_type && !batchUpdateData.supervisor_uid && !batchUpdateData.hcga_approver_uid}
              >
                Update {selectedEmployees.size} Karyawan
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setIsBatchUpdateDialogOpen(false);
                  setBatchUpdateData({ position: '', work_area: '', division: '', employee_type: '', supervisor_uid: '', hcga_approver_uid: '' });
                }}
              >
                Batal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default EmployeeManager;