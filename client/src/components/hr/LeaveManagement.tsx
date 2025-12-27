import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Check, X } from "lucide-react";

interface LeaveManagementProps {
  isAdmin: boolean;
  employeeId?: number;
}

export default function LeaveManagement({ isAdmin, employeeId }: LeaveManagementProps) {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: employeeId || 0,
    leaveType: "sick",
    startDate: "",
    endDate: "",
    reason: "",
  });

  useEffect(() => {
    fetchLeaves();
  }, [employeeId]);

  const fetchLeaves = async () => {
    try {
      const url = employeeId ? `/api/hr/leaves/employee/${employeeId}` : "/api/hr/leaves";
      const response = await fetch(url);
      const data = await response.json();
      if (data.success) {
        setLeaves(data.leaves);
      }
    } catch (error) {
      console.error("Failed to fetch leaves:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/hr/leaves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        fetchLeaves();
        setIsDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      alert("An error occurred");
    }
  };

  const handleApprove = async (id: number) => {
    try {
      const user = JSON.parse(localStorage.getItem("hrUser") || "{}");
      const response = await fetch(`/api/hr/leaves/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "approved", approvedBy: user.id }),
      });
      if ((await response.json()).success) fetchLeaves();
    } catch (error) {
      alert("An error occurred");
    }
  };

  const handleReject = async (id: number) => {
    const reason = prompt("Rejection reason:");
    if (!reason) return;
    try {
      const response = await fetch(`/api/hr/leaves/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "rejected", rejectionReason: reason }),
      });
      if ((await response.json()).success) fetchLeaves();
    } catch (error) {
      alert("An error occurred");
    }
  };

  const resetForm = () => {
    setFormData({
      employeeId: employeeId || 0,
      leaveType: "sick",
      startDate: "",
      endDate: "",
      reason: "",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>{isAdmin ? "Leave Management" : "My Leave Requests"}</CardTitle>
            <CardDescription>{isAdmin ? "Approve or reject leave requests" : "View and manage your leave requests"}</CardDescription>
          </div>
          {!isAdmin && (
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Request Leave
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {isAdmin && <TableHead>Employee</TableHead>}
              <TableHead>Type</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>End Date</TableHead>
              <TableHead>Reason</TableHead>
              <TableHead>Status</TableHead>
              {isAdmin && <TableHead>Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {leaves.map((leave: any) => (
              <TableRow key={leave.id || leave.leave?.id}>
                {isAdmin && <TableCell>{leave.employee?.firstName} {leave.employee?.lastName}</TableCell>}
                <TableCell className="capitalize">{leave.leaveType || leave.leave?.leaveType}</TableCell>
                <TableCell>{new Date(leave.startDate || leave.leave?.startDate).toLocaleDateString()}</TableCell>
                <TableCell>{new Date(leave.endDate || leave.leave?.endDate).toLocaleDateString()}</TableCell>
                <TableCell className="max-w-xs truncate">{leave.reason || leave.leave?.reason}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    (leave.status || leave.leave?.status) === 'approved' ? 'bg-green-100 text-green-800' :
                    (leave.status || leave.leave?.status) === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {leave.status || leave.leave?.status}
                  </span>
                </TableCell>
                {isAdmin && (leave.status || leave.leave?.status) === 'pending' && (
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => handleApprove(leave.id || leave.leave?.id)}>
                        <Check className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleReject(leave.id || leave.leave?.id)}>
                        <X className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Leave</DialogTitle>
            <DialogDescription>Submit a new leave request</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="leaveType">Leave Type</Label>
                <select
                  id="leaveType"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.leaveType}
                  onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                >
                  <option value="sick">Sick Leave</option>
                  <option value="vacation">Vacation</option>
                  <option value="personal">Personal</option>
                  <option value="maternity">Maternity</option>
                  <option value="paternity">Paternity</option>
                  <option value="unpaid">Unpaid</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason</Label>
                <textarea
                  id="reason"
                  className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Submit Request</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
