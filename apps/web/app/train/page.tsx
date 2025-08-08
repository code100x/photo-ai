"use client" 
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { UploadModal } from "@/components/ui/upload"
import { useState } from "react"
import axios from "axios"
import { BACKEND_URL } from "../config"
import { useRouter } from "next/navigation"
import { useAuth } from "@clerk/nextjs"
import JSZip from "jszip"

export default function Train() {
    const { getToken } = useAuth();
    const [zipUrl, setZipUrl] = useState("");
    const [type, setType] = useState("Man")
    const [age, setAge] = useState<string>()
    const [ethinicity, setEthinicity] = useState<string>()
    const [eyeColor, setEyeColor] = useState<string>()
    const [bald, setBald] = useState(false)
    const [name, setName] = useState("")
    const router = useRouter();

    async function trainModal() {
        // Add type here
        const input = {
            zipUrl,
            type,
            age: parseInt(age ?? "0"),
            ethinicity,
            eyeColor,
            bald,
            name
        };

        const token = await getToken()
        await axios.post(`${BACKEND_URL}/ai/training`, input, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        router.push("/");
    }

    return (
        <div className="flex flex-col items-center justify-center h-screen">
        <Card className="w-[350px] px-4">
            <CardHeader>
                <CardTitle>Train New Model</CardTitle>
                <CardDescription>Create a custom AI model with your photos</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid w-full items-center gap-4">
                    <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="name">Name</Label>
                        <Input onChange={(e) => setName(e.target.value)} id="name" placeholder="Name of the model" />
                    </div>
                    <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="name">Type</Label>
                        <Select onValueChange={(value) => {
                            setType(value)
                        }}>
                            <SelectTrigger id="name">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent position="popper">
                                <SelectItem value="Man">Man</SelectItem>
                                <SelectItem value="Woman">Woman</SelectItem>
                                <SelectItem value="Others">Others</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="name">Age</Label>
                        <Input id="name" placeholder="Age of the model" onChange={(e) => {
                            setAge(e.target.value)
                        }} />
                    </div>
                    <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="name">Ethinicity</Label>
                        <Select onValueChange={(value) => {
                            setEthinicity(value)
                        }}>
                            <SelectTrigger id="name">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent position="popper">
                                <SelectItem value="White">White</SelectItem>
                                <SelectItem value="Black">Black</SelectItem>
                                <SelectItem value="Asian_American">Asian American</SelectItem>
                                <SelectItem value="East_Asian">East Asian</SelectItem>
                                <SelectItem value="South_East_Asian">South East Asian</SelectItem>
                                <SelectItem value="South_Asian">South Asian</SelectItem>
                                <SelectItem value="Middle_Eastern">Middle Eastern</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="name">Eye Color</Label>
                        <Select onValueChange={(value) => {
                            setEyeColor(value)
                        }}>
                            <SelectTrigger id="name">
                                <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent position="popper">
                                <SelectItem value="Brown">Brown</SelectItem>
                                <SelectItem value="Blue">Blue</SelectItem>
                                <SelectItem value="Hazel">Hazel</SelectItem>
                                <SelectItem value="Gray">Gray</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex flex-col space-y-1.5">
                        <Label htmlFor="name">Bald</Label>
                        <Switch onCheckedChange={setBald} />
                    </div>
                    <UploadModal handleUpload={async (files) => {
                        if (files.length > 50) {
                            alert("Maximum 50 images allowed");
                            return;
                        }

                        try {
                            const token = await getToken();
                            
                            const zip = new JSZip();
                            
                            for (const file of files) {
                                zip.file(file.name, await file.arrayBuffer());
                            }

                            const content = await zip.generateAsync({ type: "blob" });

                            // Upload through backend to avoid CORS issues
                            const response = await axios.post(`${BACKEND_URL}/upload-zip`, content, {
                                headers: { 
                                    Authorization: `Bearer ${token}`,
                                    'Content-Type': 'application/zip',
                                },
                            });

                            if (response.data.success) {
                                const { url } = response.data;
                                setZipUrl(url);
                            } else {
                                throw new Error(response.data.error || 'Upload failed');
                            }
                        } catch (error) {
                            console.error('Upload failed:', error);
                            alert('Failed to upload files. Please try again.');
                        }
                    }} uploadProgress={0} isUploading={false} />
                </div>
            </CardContent>
            <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => {
                    router.push("/")
                }}>Cancel</Button>
                <Button 
                    disabled={!name || !zipUrl || !type || !age || !ethinicity || !eyeColor }
                    onClick={trainModal}
                >Create Model</Button>
            </CardFooter>
            </Card>
        </div>
    )
}