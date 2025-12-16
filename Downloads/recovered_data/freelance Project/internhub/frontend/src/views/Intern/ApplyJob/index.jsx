import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

// material-ui
import { useTheme } from '@mui/material/styles';
import {
  Grid,
  Card,
  CardHeader,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Divider,
  Chip,
  Alert,
  CircularProgress,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  IconButton
} from '@mui/material';

// project import
import { gridSpacing } from 'config.js';
import { applicationAPI, profileAPI } from '../../../services/api';

// assets
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DescriptionIcon from '@mui/icons-material/Description';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';

// components
import VideoPlayerModal from '../../../component/VideoPlayerModal';

// ==============================|| APPLY JOB ||============================== //

const ApplyJob = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  
  const job = location.state?.job;
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [profile, setProfile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeOption, setResumeOption] = useState('existing'); // 'existing' or 'upload'
  const [uploadedResume, setUploadedResume] = useState(null);
  const [resumePreview, setResumePreview] = useState(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoData, setVideoData] = useState(null);

  // Fetch profile data on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const response = await profileAPI.getProfile();
        if (response.success) {
          setProfile(response.data);
        } else {
          setError(response.message || 'Failed to fetch profile');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploadedResume(file);
      
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setResumePreview(previewUrl);
    }
  };

  const handleSubmitApplication = async () => {
    try {
      setSubmitting(true);
      setError(null);
      
      let resumeData = '';
      
      if (resumeOption === 'existing' && profile?.resume) {
        resumeData = profile.resume;
      } else if (resumeOption === 'upload' && uploadedResume) {
        // In a real implementation, you would upload the file to a server
        // For now, we'll just use a placeholder
        resumeData = 'uploaded_resume_placeholder';
      } else {
        throw new Error('Please provide a resume');
      }
      
      const applicationData = {
        jobId: job._id,
        coverLetter,
        resume: resumeData
      };
      
      const response = await applicationAPI.applyForJob(applicationData);
      
      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/app/intern/applied-jobs');
        }, 2000);
      } else {
        setError(response.message || 'Failed to submit application');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error submitting application');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Grid container spacing={gridSpacing} justifyContent="center">
        <Grid item xs={12} sx={{ textAlign: 'center', py: 5 }}>
          <CircularProgress />
          <Typography variant="h6" sx={{ mt: 2 }}>
            Loading job details...
          </Typography>
        </Grid>
      </Grid>
    );
  }

  if (!job) {
    return (
      <Grid container spacing={gridSpacing}>
        <Grid item xs={12}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 5 }}>
              <Typography variant="h4" color="error">
                Job not found
              </Typography>
              <Button 
                startIcon={<ArrowBackIcon />} 
                onClick={() => navigate(-1)} 
                sx={{ mt: 2 }}
              >
                Go Back
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  }

  return (
    <Grid container spacing={gridSpacing}>
      <Grid item xs={12}>
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate(-1)} 
          sx={{ mb: 2 }}
        >
          Back to Jobs
        </Button>
      </Grid>
      
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title={
              <Box display="flex" alignItems="center" gap={1}>
                <WorkOutlineIcon sx={{ color: theme.palette.primary.main }} />
                <Typography variant="h3">Apply for Job</Typography>
              </Box>
            }
            subheader="Submit your application for this position"
          />
        </Card>
      </Grid>

      {error && (
        <Grid item xs={12}>
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Grid>
      )}
      
      {success && (
        <Grid item xs={12}>
          <Alert severity="success">
            Application submitted successfully! Redirecting to your applications...
          </Alert>
        </Grid>
      )}

      <Grid item xs={12} lg={8}>
        <Card>
          <CardHeader
            title={<Typography variant="h4">Job Details</Typography>}
          />
          <Divider />
          <CardContent>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
                {job.title}
              </Typography>
              <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                {job.company || job.employer?.companyName || 'Company'}
              </Typography>
              
              <Box display="flex" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
                <Chip 
                  label={job.location} 
                  variant="outlined" 
                />
                <Chip 
                  label={job.jobType || job.type || 'N/A'} 
                  color="primary" 
                />
                {job.stipend && (
                  <Chip 
                    label={`₹${job.stipend.min?.toLocaleString?.() || job.stipend.min}-${job.stipend.max?.toLocaleString?.() || job.stipend.max}`} 
                    variant="outlined" 
                  />
                )}
                {job.experience && (
                  <Chip 
                    label={job.experience} 
                    variant="outlined" 
                  />
              
              {/* Watch Video Button */}
              {job.videoStatus === 'completed' && job.videoUrl && (
                <Box sx={{ mb: 3 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    size="large"
                    startIcon={<PlayCircleOutlineIcon />}
                    onClick={() => {
                      setVideoData({
                        videoUrl: job.videoUrl,
                        videoStatus: job.videoStatus
                      });
                      setVideoModalOpen(true);
                    }}
                    fullWidth
                    sx={{
                      py: 1.5,
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      boxShadow: 3,
                      '&:hover': {
                        boxShadow: 6
                      }
                    }}
                  >
                    Watch Job Overview Video
                  </Button>
                </Box>
              )}
              
              {job.description && (
                <>
                  <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                    Job Description:
                  </Typography>
                  <Typography variant="body1" color="textSecondary" sx={{ mb: 2, lineHeight: 1.7 }}>
                    {job.description}
                  </Typography>
                </>
              )}  </Typography>
                </>
              )}
              
              {job.requirements && job.requirements.length > 0 && (
                <>
                  <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                    Requirements:
                  </Typography>
                  <ul>
                    {job.requirements.map((req, idx) => (
                      <li key={idx}>
                        <Typography variant="body1" color="textSecondary" sx={{ mb: 1 }}>
                          {req}
                        </Typography>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} lg={4}>
        <Card>
          <CardHeader
            title={<Typography variant="h4">Your Application</Typography>}
          />
          <Divider />
          <CardContent>
            <Box sx={{ mb: 3 }}>
              <FormControl component="fieldset" fullWidth>
                <FormLabel component="legend" sx={{ mb: 2, fontWeight: 600 }}>
                  Select Resume
                </FormLabel>
                <RadioGroup
                  value={resumeOption}
                  onChange={(e) => setResumeOption(e.target.value)}
                >
                  <FormControlLabel 
                    value="existing" 
                    control={<Radio />} 
                    label={
                      <Box>
                        <Typography variant="body1">Use Existing Resume</Typography>
                        <Typography variant="caption" color="textSecondary">
                          {profile?.resume ? 'Resume already created' : 'No existing resume found'}
                        </Typography>
                      </Box>
                    }
                    disabled={!profile?.resume}
                  />
                  <FormControlLabel 
                    value="upload" 
                    control={<Radio />} 
                    label="Upload New Resume (PDF)"
                  />
                </RadioGroup>
              </FormControl>
              
              {resumeOption === 'upload' && (
                <Box sx={{ mt: 2 }}>
                  <input
                    accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    id="resume-upload"
                    type="file"
                    onChange={handleFileUpload}
                  />
                  <label htmlFor="resume-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<UploadFileIcon />}
                      fullWidth
                    >
                      Choose File
                    </Button>
                  </label>
                  
                  {uploadedResume && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="body2" sx={{ mb: 1 }}>
                        Selected file: {uploadedResume.name}
                      </Typography>
                      {resumePreview && (
                        <iframe 
                          src={resumePreview} 
                          title="Resume Preview"
                          style={{ width: '100%', height: '200px', border: '1px solid #ccc' }}
                        />
                      )}
                    </Box>
                  )}
                </Box>
              )}
            </Box>
            
            <Divider sx={{ my: 2 }} />
            
            <Box>
              <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 600 }}>
                Cover Letter
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={6}
                placeholder="Why are you interested in this position? What makes you a good fit?"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              />
            </Box>
            
            <Box sx={{ mt: 3 }}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSubmitApplication}
                disabled={submitting || 
                  (resumeOption === 'existing' && !profile?.resume) || 
                  (resumeOption === 'upload' && !uploadedResume)}
              >
                {submitting ? (
                  <>
                    <CircularProgress size={20} sx={{ mr: 1 }} />
                    Submitting...
                  </>
                ) : (
                  'Submit Application'
                )}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      {/* Video Player Modal */}
      {videoData && (
        <VideoPlayerModal
          open={videoModalOpen}
          onClose={() => setVideoModalOpen(false)}
          videoUrl={videoData.videoUrl}
          videoStatus={videoData.videoStatus}
          jobTitle={job.title}
        />
      )}
    </Grid>
  );
};

export default ApplyJob;