import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface AttendanceManagementProps {
  isAdmin: boolean;
  employeeId?: number;
}

export default function AttendanceManagement({ isAdmin, employeeId }: AttendanceManagementProps) {
  const [attendance, setAttendance] = useState<any[]>([]);

  useEffect(() => {
    fetchAttendance();
  }, [employeeId]);

  const fetchAttendance = async () => {
    try {
      const response = await fetch("/api/hr/attendance");
      const data = await response.json();
      if (data.success) {
        let records = data.attendance;
        if (employeeId) {
          records = records.filter((a: any) => a.attendance.employeeId === employeeId);
        }
        setAttendance(records);
      }
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isAdmin ? "Attendance Records" : "My Attendance"}</CardTitle>
        <CardDescription>View attendance and check-in/check-out records</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              {isAdmin && <TableHead>Employee</TableHead>}
              <TableHead>Date</TableHead>
              <TableHead>Check In</TableHead>
              <TableHead>Check Out</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Late</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {attendance.map((record: any) => (
              <TableRow key={record.attendance.id}>
                {isAdmin && <TableCell>{record.employee?.firstName} {record.employee?.lastName}</TableCell>}
                <TableCell>{new Date(record.attendance.date).toLocaleDateString()}</TableCell>
                <TableCell>{record.attendance.checkIn ? new Date(record.attendance.checkIn).toLocaleTimeString() : "N/A"}</TableCell>
                <TableCell>{record.attendance.checkOut ? new Date(record.attendance.checkOut).toLocaleTimeString() : "N/A"}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    record.attendance.status === 'present' ? 'bg-green-100 text-green-800' :
                    record.attendance.status === 'late' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {record.attendance.status}
                  </span>
                </TableCell>
                <TableCell>{record.attendance.isLate ? `${record.attendance.lateMinutes} min` : "No"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
