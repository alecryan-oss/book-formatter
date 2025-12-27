import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus } from "lucide-react";

export default function HRScreeningManagement() {
  const [screenings, setScreenings] = useState<any[]>([]);

  useEffect(() => {
    fetchScreenings();
  }, []);

  const fetchScreenings = async () => {
    try {
      const response = await fetch("/api/hr/screenings");
      const data = await response.json();
      if (data.success) {
        setScreenings(data.screenings);
      }
    } catch (error) {
      console.error("Failed to fetch screenings:", error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>HR Screening & Recruitment</CardTitle>
            <CardDescription>Manage candidate screenings and interviews</CardDescription>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Candidate
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Candidate</TableHead>
              <TableHead>Position</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Rating</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {screenings.map((screening) => (
              <TableRow key={screening.id}>
                <TableCell className="font-medium">{screening.candidateName}</TableCell>
                <TableCell>{screening.positionApplied}</TableCell>
                <TableCell>{screening.candidateEmail}</TableCell>
                <TableCell>
                  <span className={`px-2 py-1 rounded-full text-xs capitalize ${
                    screening.status === 'completed' ? 'bg-green-100 text-green-800' :
                    screening.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {screening.status.replace('_', ' ')}
                  </span>
                </TableCell>
                <TableCell>{screening.rating ? `${screening.rating}/10` : "N/A"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
