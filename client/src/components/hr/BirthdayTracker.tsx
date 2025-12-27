import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cake } from "lucide-react";

export default function BirthdayTracker() {
  const [birthdays, setBirthdays] = useState<any[]>([]);

  useEffect(() => {
    fetchBirthdays();
  }, []);

  const fetchBirthdays = async () => {
    try {
      const response = await fetch("/api/hr/employees/birthdays/upcoming");
      const data = await response.json();
      if (data.success) {
        setBirthdays(data.birthdays);
      }
    } catch (error) {
      console.error("Failed to fetch birthdays:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Birthdays</CardTitle>
        <CardDescription>Employee birthdays in the next month</CardDescription>
      </CardHeader>
      <CardContent>
        {birthdays.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {birthdays.map((employee) => (
              <div key={employee.id} className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-gray-50">
                <div className="bg-pink-100 p-3 rounded-full">
                  <Cake className="h-6 w-6 text-pink-600" />
                </div>
                <div>
                  <p className="font-medium">{employee.firstName} {employee.lastName}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(employee.dateOfBirth).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Cake className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No upcoming birthdays</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
