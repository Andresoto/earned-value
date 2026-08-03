import { envs } from "./config";
import { projectController, activityController } from "./main/dependencies";
import { createExpressApp } from "./presentation/express-app";

const app = createExpressApp(projectController, activityController);

app.listen(envs.PORT, () => {
    console.log(`Server running on port ${envs.PORT}`);
});
