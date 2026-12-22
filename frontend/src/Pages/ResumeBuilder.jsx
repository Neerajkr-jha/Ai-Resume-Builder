import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { sectionError } from "../resumeValidation";
import {
  ArrowLeftIcon,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  FileText,
  FolderIcon,
  GraduationCap,
  Share2,
  Sparkles,
  User,
} from "lucide-react";
import PersonalInfoForm from "../components/PersonalInfoForm";
import ResumePreview from "../components/ResumePreview";
import TemplateSelector from "../components/TemplateSelector";
import ColorPicker from "../components/ColorPicker";
import ProfessionalSummaryForm from '../components/ProfessionalSummaryForm'
import ExperienceForm from "../components/ExperienceForm";
import EducationForm from "../components/EducationForm";
import ProjectForm from "../components/ProjectForm";
import SkillForm from "../components/SkillForm";
import {useSelector} from 'react-redux'
import api from '../configs/api'
import {toast} from 'react-hot-toast'

function ResumeBuilder() {
  const { resumeId } = useParams();
  const {token} = useSelector(state => state.auth)

  const [resumeData, setResumeData] = useState({
    _id: "",
    personal_info: {},
    professional_summary: "",
    experience: [],
    education: [],
    project: [],
    skills: [],
    template: "classic",
    accent_color: "#3B82F6",
    public: false,
  });

  const loadExistingResume=async () => {
    try {
      const {data} = await api.get('/api/resumes/get/' + resumeId,{headers:{
        Authorization:token
      }})
      if(data.resume){
        setResumeData(data.resume)
        document.title=data.resume.title;
      }
    } catch (error) {
      console.log(error.message)
    }
  }

  // Progress bar states
  const [isSaving, setIsSaving] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [removeBackground, setRemoveBackground] = useState(false);

  const sections = [
    { id: "personal", name: "Personal Info", icon: User },
    { id: "summary", name: "Summary", icon: FileText },
    { id: "experience", name: "Experience", icon: Briefcase },
    { id: "education", name: "Education", icon: GraduationCap },
    { id: "project", name: "Projects", icon: FolderIcon },
    { id: "skills", name: "Skills", icon: Sparkles },
  ];

  const activeSection = sections[activeSectionIndex];
  const error = sectionError(activeSection.id, resumeData);
  const canAdvance = !error && activeSectionIndex < sections.length - 1;

  useEffect(() => {
    loadExistingResume();
  }, []);
  

  //make public / private
  const chnageResumeVisibility= async()=>{
    try {
    const formData=new FormData();
    formData.append("resumeId",resumeId)
    formData.append("resumeData",JSON.stringify({public:!resumeData.public}))
    const {data} = await api.put('/api/resumes/update',formData,{headers:{
        Authorization:token
    }})

    setResumeData({...resumeData,public:!resumeData.public})
    toast.success(data.message)
    } catch (error) {
      console.error("Error saving resume",error)
    }
  }
  //sharing resume
 const handleShare = async () => {
  const resumeUrl = `${window.location.origin}/view/${resumeId}`;

  if (navigator.share) {
    try {
      await navigator.share({
        title: "My Resume",
        text: "Check out my resume",
        url: resumeUrl,
      });
    } catch (err) {
      console.log("Share cancelled", err);
    }
  } else {
    alert("Share not supported. Copying link...");
    navigator.clipboard.writeText(resumeUrl);
  }
};

  const pdfDialog = useRef(null);
  const downloadResume = async () => {
    pdfDialog.current.close();
    await document.fonts.ready;
    window.print();
  }

  //save resume 
  const saveResume = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      let updatedResumeData=structuredClone(resumeData)

      // remove image from updated resume data
      if(typeof resumeData.personal_info.image === 'object'){
        delete updatedResumeData.personal_info.image
      }
      const formData=new FormData();
      formData.append("resumeId",resumeId)
      formData.append("resumeData",JSON.stringify(updatedResumeData))

      removeBackground && formData.append("removeBackground","yes")
      typeof resumeData.personal_info.image === 'object' && formData.append("image",resumeData.personal_info.image)
      
      const {data} = await api.put('/api/resumes/update',formData,{headers:{
        Authorization:token,
      }})

      if (!data.resume) throw new Error("Resume was not saved");
      setResumeData(data.resume);
      if (canAdvance && !sectionError(activeSection.id, data.resume)) {
        setActiveSectionIndex(activeSectionIndex + 1);
      }
      toast.success("Changes saved");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div inert={isSaving} aria-busy={isSaving}>
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Link
          to={"/app"}
          className="inline-flex gap-2 items-center text-slate-500 hover:text-slate-700 transition-all"
        >
          <ArrowLeftIcon className="size-4" /> Back to Dashboard
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left panel */}
          <div className="relative lg:col-span-5 rounded-lg overflow-hidden">
            <div className="bg-white rounded-lg shadow-sm border border-blue-200 pt-1 p-6">

              {/* Progress bar */}
              <hr className="absolute top-0 left-0 right-0 border-2 border-gray-200" />

              <hr
                className="absolute top-0 left-0 h-1 bg-linear-to-r from-blue-500 to-blue-600 border-none transition-all duration-700"
                style={{
                  width: `${(activeSectionIndex * 100) / (sections.length - 1)}%`,
                }}
              />
               {/* section Navigation */}
               <div className="flex justify-between items-center mb-6 border-b border-gray-300 py-1">
                <div className="flex items-center gap-2">
                  <TemplateSelector selectedTemplate={resumeData.template} onChange={(template)=>setResumeData(prev=>({...prev, template}))}/>
                  <ColorPicker selectedColor={resumeData.accent_color} onChange={(color)=> setResumeData(prev => ({...prev ,accent_color:color}))}/>
                </div>

                {/* next and previous logic */}
                
                <div className="flex items-center">
                  {activeSectionIndex !==0 && (
                    <button onClick={()=>setActiveSectionIndex((prevIndex)=>Math.max(prevIndex-1,0))} className="flex items-center gap-1 p-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all" disabled={activeSectionIndex==0}>
                      <ChevronLeft className="size-4"/>
                      Previous
                    </button>
                  )}
                   <button
                     onClick={() => setActiveSectionIndex(activeSectionIndex + 1)}
                     disabled={!canAdvance}
                     aria-describedby={error ? "section-error" : undefined}
                     className="flex items-center gap-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                    Next
                      <ChevronRight className="size-4"/>
                    </button>
                </div>
               </div>
               {/* form content */}
               {error && (
                 <p id="section-error" role="status" className="mb-4 text-sm text-amber-800">
                   {error}
                 </p>
               )}
               <div className="space-y-6">
                {/* for personal information */}
                {activeSection.id === 'personal' && (
                  <PersonalInfoForm data={resumeData.personal_info} onChange={(data)=>setResumeData(prev=>({...prev,personal_info:data}))} removeBackground={removeBackground} setRemoveBackground={setRemoveBackground}/>
                )}
                {/* for professional summary */}
                {activeSection.id === 'summary' && (
                  <div>
                    <ProfessionalSummaryForm data={resumeData.professional_summary} onChange={(data)=>setResumeData(prev=>({...prev,professional_summary:data}))} setResumeData={setResumeData}/>
                  </div>
                )}
                {activeSection.id === 'experience' && (
                  <div>
                    <ExperienceForm data={resumeData.experience} onChange={(data)=>setResumeData(prev=>({...prev,experience:data}))}/>
                  </div>
                )}
                {activeSection.id === 'education' && (
                  <div>
                    <EducationForm data={resumeData.education} onChange={(data)=>setResumeData(prev=>({...prev,education:data}))}/>
                  </div>
                )}
                {activeSection.id === 'project' && (
                  <div>
                    <ProjectForm data={resumeData.project} onChange={(data)=>setResumeData(prev=>({...prev,project:data}))}/>
                  </div>
                )}
                {activeSection.id === 'skills' && (
                  <div>
                    <SkillForm data={resumeData.skills} onChange={(data)=>setResumeData(prev=>({...prev,skills:data}))}/>
                  </div>
                )}
               </div>
               <button onClick={saveResume} disabled={isSaving} className='bg-linear-to-br from-blue-100 to-blue-200 ring-blue-300 text-blue-600 ring hover:ring-blue-400 transition-all rounded-md px-6 py-2 mt-6 text-sm'>
                {isSaving ? "Saving…" : "Save Changes"}
               </button>
            </div>
          </div>

          {/* Right panel */}
          <div className="lg:col-span-7 max-lg:mt-6">
            {/* ------top buttons------ */}
            <div className="relative w-full">
              <div className="absolute bottom-3 right-0 left-0 flex items-center gap-2 justify-end">
                {resumeData.public && 
                (
                  <button onClick={handleShare} className='flex items-center p-2 px-4 gap-2 text-xs bg-linear-to-br from-blue-100 to-blue-200 text-blue-600 rounded-xl ring-blue-300 hover:ring transition-colors border hover:border-blue-600'>
                    <Share2 className="size-4"/>
                    <span>Share</span>
                  </button>
                )}
                <button onClick={chnageResumeVisibility} className='flex items-center p-2 px-4 gap-2 text-xs bg-linear-to-br from-purple-100 to-purple-200 text-purple-600 rounded-xl ring-purple-300 hover:ring transition-colors border hover:border-purple-600'>
                  {resumeData.public ? <EyeIcon className="size-4"/> : <EyeOffIcon className="size-4"/>}
                  {resumeData.public ? 'Public': 'Private'}
                </button>
                <button onClick={() => pdfDialog.current.showModal()} title="Download PDF" aria-label="Download A4 PDF" aria-haspopup="dialog" className='flex items-center p-2 px-4 gap-2 text-xs bg-linear-to-br from-blue-100 to-blue-200 text-blue-600 rounded-xl ring-blue-300 hover:ring transition-color border hover:border-blue-600'>
                  <DownloadIcon  className="size-4"/>
                </button>
                <dialog ref={pdfDialog} aria-labelledby="pdf-heading" aria-describedby="pdf-help"
                  className="m-auto w-[min(26rem,90vw)] rounded-xl p-6 shadow-xl backdrop:bg-slate-900/40">
                  <h2 id="pdf-heading" className="font-semibold text-lg text-slate-900">Save a PDF with clickable links</h2>
                  <p id="pdf-help" className="mt-3 text-sm leading-6 text-slate-700">
                    In the print window, choose <strong>Save as PDF</strong> under Destination.
                    Microsoft Print to PDF can remove LinkedIn, Live and GitHub links.
                  </p>
                  <div className="mt-5 flex justify-end gap-3 text-sm">
                    <button onClick={() => pdfDialog.current.close()} className="px-3 py-2 text-slate-600">Cancel</button>
                    <button onClick={downloadResume} className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">Open print window</button>
                  </div>
                </dialog>
              </div>
            </div>
              {/* --- resume-preview --- */}
              <ResumePreview data={resumeData} template={resumeData.template} accentColor={resumeData.accent_color}/>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResumeBuilder;
