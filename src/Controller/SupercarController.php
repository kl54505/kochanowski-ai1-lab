<?php
namespace App\Controller;

use App\Exception\NotFoundException;
use App\Model\Supercar;
use App\Service\Router;
use App\Service\Templating;

class SupercarController
{
    public function indexAction(Templating $templating, Router $router): ?string
    {
        $supercars = Supercar::findAll();
        $html = $templating->render('supercar/index.html.php', [
            'supercars' => $supercars,
            'router' => $router,
        ]);
        return $html;
    }

    public function createAction(?array $requestSupercar, Templating $templating, Router $router): ?string
    {
        if ($requestSupercar) {
            $supercar = Supercar::fromArray($requestSupercar);
            $supercar->save();

            $path = $router->generatePath('supercar-index');
            $router->redirect($path);
            return null;
        } else {
            $supercar = new Supercar();
        }

        $html = $templating->render('supercar/create.html.php', [
            'supercar' => $supercar,
            'router' => $router,
        ]);
        return $html;
    }

    public function editAction(int $supercarId, ?array $requestSupercar, Templating $templating, Router $router): ?string
    {
        $supercar = Supercar::find($supercarId);
        if (! $supercar) {
            throw new NotFoundException("Missing supercar with id $supercarId");
        }

        if ($requestSupercar) {
            $supercar->fill($requestSupercar);
            $supercar->save();

            $path = $router->generatePath('supercar-index');
            $router->redirect($path);
            return null;
        }

        $html = $templating->render('supercar/edit.html.php', [
            'supercar' => $supercar,
            'router' => $router,
        ]);
        return $html;
    }

    public function showAction(int $supercarId, Templating $templating, Router $router): ?string
    {
        $supercar = Supercar::find($supercarId);
        if (! $supercar) {
            throw new NotFoundException("Missing supercar with id $supercarId");
        }

        $html = $templating->render('supercar/show.html.php', [
            'supercar' => $supercar,
            'router' => $router,
        ]);
        return $html;
    }

    public function deleteAction(int $supercarId, Router $router): ?string
    {
        $supercar = Supercar::find($supercarId);
        if (! $supercar) {
            throw new NotFoundException("Missing supercar with id $supercarId");
        }

        $supercar->delete();
        $path = $router->generatePath('supercar-index');
        $router->redirect($path);
        return null;
    }
}