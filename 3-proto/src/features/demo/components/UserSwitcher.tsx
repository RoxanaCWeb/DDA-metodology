import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MOCK_USERS } from "../data/users.data";
import type { User } from "../types";

export function UserSwitcher() {
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const navigate = useNavigate();

  const handleRoleChange = (role: "MANAGER" | "AGENT") => {
    const user = MOCK_USERS.find((u) => u.role === role);
    if (user) {
      setCurrentUser(user);
      navigate("/tickets");
    }
  };

  return (
    <div className="flex items-center gap-3 bg-muted/50 p-2 rounded-lg border">
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8">
          <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
          <AvatarFallback>{currentUser.name.substring(0, 2)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium leading-none">
            {currentUser.name}
          </span>
          <span className="text-xs text-muted-foreground">
            {currentUser.role}
          </span>
        </div>
      </div>
      <div className="h-8 w-[1px] bg-border mx-1" />
      <Select
        value={currentUser.role}
        onValueChange={(val) => handleRoleChange(val as "MANAGER" | "AGENT")}
      >
        <SelectTrigger className="w-[130px] h-8 text-xs">
          <SelectValue placeholder="Switch Role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="MANAGER">Manager</SelectItem>
          <SelectItem value="AGENT">Agent</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
